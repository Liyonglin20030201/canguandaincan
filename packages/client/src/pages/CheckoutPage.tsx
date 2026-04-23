import React, { useEffect, useState } from 'react';
import {
  NavBar,
  Toast,
  Button,
  List,
  Card,
  Modal,
  Space,
  Badge,
} from 'antd-mobile';
import { Order, OrderStatus, Payment, Table } from '../types';
import { orderApi, paymentApi, tableApi } from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';

const getStatusLabel = (status: OrderStatus): string => {
  switch (status) {
    case OrderStatus.PENDING:
      return '待处理';
    case OrderStatus.PREPARING:
      return '制作中';
    case OrderStatus.READY:
      return '已完成';
    case OrderStatus.COMPLETED:
      return '已结账';
    case OrderStatus.CANCELLED:
      return '已取消';
    default:
      return status;
  }
};

const CheckoutPage: React.FC = () => {
  const { tableId } = useParams<{ tableId: string }>();
  const [table, setTable] = useState<Table | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('微信支付');
  const [lastPayment, setLastPayment] = useState<Payment | null>(null);
  const navigate = useNavigate();

  const loadData = async () => {
    if (!tableId) return;
    setLoading(true);
    try {
      const [tableRes, ordersRes] = await Promise.all([
        tableApi.getById(tableId),
        orderApi.getByTable(tableId),
      ]);
      setTable(tableRes.data);
      const activeOrders = ordersRes.data.filter(
        (o) => o.status !== OrderStatus.CANCELLED && o.status !== OrderStatus.COMPLETED
      );
      setOrders(activeOrders);

      if (activeOrders.length > 0) {
        const allPayments = await Promise.all(
          activeOrders.map((o) => paymentApi.getByOrder(o.id))
        );
        setPayments(allPayments.flatMap((p) => p.data));
      }
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '加载数据失败',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tableId]);

  const totalAmount = orders.reduce((total, order) => total + order.totalAmount, 0);
  const paidAmount = payments.reduce((total, p) => total + p.amount, 0);
  const remainingAmount = totalAmount - paidAmount;

  const handlePayment = async () => {
    if (remainingAmount <= 0) {
      Toast.show({
        icon: 'fail',
        content: '该订单已完成支付',
      });
      return;
    }

    if (orders.length === 0) {
      Toast.show({
        icon: 'fail',
        content: '没有可支付的订单',
      });
      return;
    }

    try {
      const totalOrderAmount = orders.reduce((sum, o) => sum + o.totalAmount, 0);
      let remainingToDistribute = remainingAmount;
      const createdPayments: Payment[] = [];

      for (let i = 0; i < orders.length; i++) {
        const order = orders[i];
        let paymentAmount: number;

        if (i === orders.length - 1) {
          paymentAmount = remainingToDistribute;
        } else {
          paymentAmount = Math.round((order.totalAmount / totalOrderAmount) * remainingAmount * 100) / 100;
        }

        remainingToDistribute -= paymentAmount;

        if (paymentAmount > 0) {
          const paymentRes = await paymentApi.create({
            orderId: order.id,
            amount: paymentAmount,
            method: selectedPaymentMethod,
          });
          createdPayments.push(paymentRes.data);
        }

        await orderApi.updateStatus(order.id, OrderStatus.COMPLETED);
      }

      if (createdPayments.length > 0) {
        setLastPayment(createdPayments[createdPayments.length - 1]);
      }

      await tableApi.closeTable(tableId!);

      Toast.show({
        icon: 'success',
        content: `成功支付 ${orders.length} 个订单`,
      });
      setShowPaymentModal(false);
      setShowReceiptModal(true);
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '支付失败',
      });
    }
  };

  const handlePrintReceipt = () => {
    const printArea = document.getElementById('receipt-print-area');
    if (printArea) {
      window.print();
    }
  };

  const handleBack = () => {
    navigate('/tables');
  };

  const paymentMethods = [
    { value: '微信支付', icon: '💚' },
    { value: '支付宝', icon: '💙' },
    { value: '现金', icon: '💵' },
    { value: '会员卡', icon: '💳' },
  ];

  return (
    <div className="app-container">
      <NavBar onBack={handleBack}>
        {table ? `${table.number}号桌 - 结账` : '结账'}
      </NavBar>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>加载中...</div>
        ) : (
          <>
            <Card style={{ margin: '12px' }}>
              <div style={{ padding: '16px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <span style={{ fontSize: '16px', fontWeight: 'bold' }}>
                    {table?.number}号桌
                  </span>
                  <Badge
                    content={
                      table?.status === 'occupied' ? '用餐中' : getStatusLabel(orders[0]?.status || OrderStatus.PENDING)
                    }
                    color={table?.status === 'occupied' ? '#f44336' : '#1677ff'}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    padding: '8px 0',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <span style={{ color: '#666' }}>消费总额：</span>
                  <span style={{ fontSize: '18px', color: '#f44336', fontWeight: 'bold' }}>
                    ¥{totalAmount.toFixed(2)}
                  </span>
                </div>

                {paidAmount > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      padding: '8px 0',
                    }}
                  >
                    <span style={{ color: '#666' }}>已支付：</span>
                    <span style={{ color: '#4caf50', fontWeight: 'bold' }}>
                      ¥{paidAmount.toFixed(2)}
                    </span>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    borderTop: '2px solid #f0f0f0',
                    marginTop: '8px',
                  }}
                >
                  <span style={{ fontSize: '16px', fontWeight: 'bold' }}>应付金额：</span>
                  <span style={{ fontSize: '24px', color: '#f44336', fontWeight: 'bold' }}>
                    ¥{remainingAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </Card>

            <Card style={{ margin: '12px' }}>
              <List header="消费明细">
                {orders.map((order, orderIndex) => (
                  <React.Fragment key={order.id}>
                    <List.Item
                      prefix="📅"
                      extra={
                        <span style={{ color: '#666' }}>
                          {new Date(order.createdAt).toLocaleString('zh-CN')}
                        </span>
                      }
                    >
                      订单 #{orderIndex + 1}
                    </List.Item>
                    {order.items.map((item, itemIndex) => (
                      <List.Item
                        key={itemIndex}
                        extra={
                          <span style={{ color: '#f44336', fontWeight: 'bold' }}>
                            ¥{(item.price * item.quantity).toFixed(2)}
                          </span>
                        }
                      >
                        <div>
                          {item.menuItemName} × {item.quantity}
                          {item.remark && (
                            <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                              备注：{item.remark}
                            </div>
                          )}
                        </div>
                      </List.Item>
                    ))}
                  </React.Fragment>
                ))}
              </List>
            </Card>

            {payments.length > 0 && (
              <Card style={{ margin: '12px' }}>
                <List header="支付记录">
                  {payments.map((payment, index) => (
                    <List.Item
                      key={index}
                      prefix={payment.method === '微信支付' ? '💚' : payment.method === '支付宝' ? '💙' : payment.method === '现金' ? '💵' : '💳'}
                      extra={
                        <span style={{ color: '#4caf50', fontWeight: 'bold' }}>
                          +¥{payment.amount.toFixed(2)}
                        </span>
                      }
                    >
                      <div>{payment.method}</div>
                      <div style={{ fontSize: '12px', color: '#999' }}>
                        {new Date(payment.createdAt).toLocaleString('zh-CN')}
                      </div>
                    </List.Item>
                  ))}
                </List>
              </Card>
            )}
          </>
        )}
      </div>

      <div className="cart-bottom-bar">
        <div className="cart-info">
          <div>
            <span style={{ color: '#666' }}>应付：</span>
            <span className="cart-total">{remainingAmount.toFixed(2)}</span>
          </div>
        </div>
        <Button
          className="cart-button"
          color="primary"
          size="large"
          disabled={remainingAmount <= 0}
          onClick={() => setShowPaymentModal(true)}
        >
          立即支付
        </Button>
      </div>

      <Modal
        visible={showPaymentModal}
        title="选择支付方式"
        onClose={() => setShowPaymentModal(false)}
        content={
          <div style={{ padding: '16px 0' }}>
            <div
              style={{
                textAlign: 'center',
                marginBottom: '20px',
                padding: '16px',
                background: '#f5f5f5',
                borderRadius: '8px',
              }}
            >
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>支付金额</div>
              <div style={{ fontSize: '32px', color: '#f44336', fontWeight: 'bold' }}>
                ¥{remainingAmount.toFixed(2)}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
              }}
            >
              {paymentMethods.map((method) => (
                <div
                  key={method.value}
                  style={{
                    padding: '16px',
                    border: `2px solid ${selectedPaymentMethod === method.value ? '#1677ff' : '#e5e5e5'}`,
                    borderRadius: '8px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: selectedPaymentMethod === method.value ? '#e6f4ff' : 'white',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => setSelectedPaymentMethod(method.value)}
                >
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>{method.icon}</div>
                  <div style={{ fontSize: '14px', fontWeight: '500' }}>{method.value}</div>
                </div>
              ))}
            </div>
          </div>
        }
        footer={[
          <Button key="cancel" onClick={() => setShowPaymentModal(false)}>
            取消
          </Button>,
          <Button key="confirm" color="primary" onClick={handlePayment}>
            确认支付
          </Button>,
        ]}
      />

      <Modal
        visible={showReceiptModal}
        title="支付成功"
        onClose={() => {
          setShowReceiptModal(false);
          navigate('/tables');
        }}
        content={
          <div>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '48px', marginBottom: '8px' }}>✅</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4caf50' }}>
                支付成功
              </div>
            </div>

            <Space direction="vertical" style={{ width: '100%' }}>
              <Button block color="primary" onClick={handlePrintReceipt}>
                打印小票
              </Button>
              <Button block onClick={() => {
                setShowReceiptModal(false);
                navigate('/tables');
              }}>
                返回桌位列表
              </Button>
            </Space>

            <div id="receipt-print-area" className="print-area">
              {orders[0] && (
                <div className="receipt">
                  <div className="receipt-header">
                    <div className="receipt-title">餐厅点餐管理系统</div>
                    <div className="receipt-subtitle">收银小票</div>
                  </div>

                  <div className="receipt-info">
                    <div className="receipt-info-row">
                      <span>桌号：</span>
                      <span>{table?.number}号</span>
                    </div>
                    <div className="receipt-info-row">
                      <span>日期：</span>
                      <span>{new Date().toLocaleDateString('zh-CN')}</span>
                    </div>
                    <div className="receipt-info-row">
                      <span>时间：</span>
                      <span>{new Date().toLocaleTimeString('zh-CN')}</span>
                    </div>
                    <div className="receipt-info-row">
                      <span>单号：</span>
                      <span>{orders[0].id.slice(-8)}</span>
                    </div>
                  </div>

                  <div className="receipt-divider"></div>

                  <div className="receipt-items">
                    {orders.flatMap((order) =>
                      order.items.map((item, index) => (
                        <div key={index} className="receipt-item">
                          <div className="receipt-item-name">{item.menuItemName} × {item.quantity}</div>
                          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            ¥{(item.price * item.quantity).toFixed(2)}
                          </div>
                          {item.remark && (
                            <div className="receipt-item-remark">
                              备注：{item.remark}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="receipt-divider"></div>

                  <div className="receipt-total">
                    <div className="receipt-total-row total">
                      <span>应收金额：</span>
                      <span>¥{totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="receipt-total-row total">
                      <span>实收金额：</span>
                      <span>¥{remainingAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  {lastPayment && (
                    <div className="receipt-payment">
                      <div className="receipt-info-row">
                        <span>支付方式：</span>
                        <span>{lastPayment.method}</span>
                      </div>
                    </div>
                  )}

                  <div className="receipt-footer">
                    <div>谢谢惠顾，欢迎下次光临！</div>
                    <div style={{ marginTop: '4px' }}>
                      {new Date().toLocaleString('zh-CN')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        }
        footer={[]}
      />
    </div>
  );
};

export default CheckoutPage;
