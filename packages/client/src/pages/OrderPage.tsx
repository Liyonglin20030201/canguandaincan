import React, { useEffect, useState, useRef } from 'react';
import {
  NavBar,
  Toast,
  Button,
  Drawer,
  Badge,
  Stepper,
  TextArea,
  Space,
  Modal,
} from 'antd-mobile';
import { ExclamationCircleOutline } from 'antd-mobile-icons';
import { MenuItem, MenuItemStatus, Order } from '../types';
import { menuApi, orderApi } from '../services/api';
import { useCartStore } from '../stores/cartStore';
import { useNavigate } from 'react-router-dom';

const getTagColor = (tag: string): string => {
  if (tag === '推荐' || tag === '热销') return '#f44336';
  if (tag === '新品') return '#4caf50';
  return '#1677ff';
};

const OrderPage: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [showCart, setShowCart] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const navigate = useNavigate();

  const {
    table,
    items,
    remark,
    addItem,
    removeItem,
    updateItemQuantity,
    setRemark,
    clearCart,
    getTotalAmount,
    getTotalQuantity,
  } = useCartStore();

  const loadMenus = async () => {
    setLoading(true);
    try {
      const res = await menuApi.getAll();
      setMenuItems(res.data);
      const categorySet = new Set<string>();
      res.data.forEach((item) => categorySet.add(item.category));
      setCategories(['全部', ...Array.from(categorySet)]);
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '加载菜单失败',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenus();
    if (!table) {
      Toast.show({
        icon: 'fail',
        content: '请先选择桌位',
      });
      navigate('/tables');
    }
  }, []);

  const filteredMenuItems =
    selectedCategory === '全部'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  const handleAddToCart = (menuItem: MenuItem) => {
    if (menuItem.status === MenuItemStatus.SOLD_OUT) {
      Toast.show({
        icon: 'fail',
        content: '该菜品已售罄',
      });
      return;
    }
    addItem(menuItem);
    Toast.show({
      icon: 'success',
      content: '已加入购物车',
    });
  };

  const handleSubmitOrder = async () => {
    if (items.length === 0) {
      Toast.show({
        icon: 'fail',
        content: '请选择菜品',
      });
      return;
    }
    if (!table) {
      Toast.show({
        icon: 'fail',
        content: '请先选择桌位',
      });
      return;
    }

    setSubmitting(true);
    try {
      const orderData = {
        tableId: table.id,
        items: items.map((item) => ({
          menuItemId: item.menuItem.id,
          quantity: item.quantity,
          remark: item.remark,
        })),
        remark,
      };

      const res = await orderApi.create(orderData);
      setLastOrder(res.data);
      Toast.show({
        icon: 'success',
        content: '下单成功',
      });
      setShowCart(false);
      setShowPrint(true);
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '下单失败',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    const printArea = document.getElementById('kitchen-print-area');
    if (printArea) {
      window.print();
    }
  };

  const handleBackToTables = () => {
    clearCart();
    navigate('/tables');
  };

  const getQuantityInCart = (menuItemId: string): number => {
    const item = items.find((i) => i.menuItem.id === menuItemId);
    return item?.quantity || 0;
  };

  return (
    <div className="app-container">
      <NavBar onBack={handleBackToTables} right={
        <Button size="small" onClick={loadMenus}>
          刷新
        </Button>
      }>
        {table ? `${table.number}号桌 - 点餐` : '点餐'}
      </NavBar>

      <div className="category-tabs">
        {categories.map((category) => (
          <div
            key={category}
            className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </div>
        ))}
      </div>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>加载中...</div>
        ) : (
          <div className="menu-grid">
            {filteredMenuItems.map((menuItem) => {
              const quantity = getQuantityInCart(menuItem.id);
              return (
                <div
                  key={menuItem.id}
                  className={`menu-item-card ${menuItem.status === MenuItemStatus.SOLD_OUT ? 'sold-out' : ''}`}
                  onClick={() => handleAddToCart(menuItem)}
                >
                  <img
                    src={menuItem.thumbnail || ''}
                    alt={menuItem.name}
                    className="menu-item-image"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        let placeholder = parent.querySelector('.menu-item-placeholder');
                        if (!placeholder) {
                          placeholder = document.createElement('div');
                          placeholder.className = 'menu-item-placeholder';
                          placeholder.innerHTML = `
                            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
                              <span style="font-size: 32px;">🍽️</span>
                              <span style="font-size: 12px; color: #999; margin-top: 4px;">${menuItem.name}</span>
                            </div>
                          `;
                          parent.insertBefore(placeholder, target);
                        }
                        placeholder.style.display = 'block';
                      }
                    }}
                  />
                  <div className="menu-item-info">
                    <div className="menu-item-name">{menuItem.name}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="menu-item-price">{menuItem.price.toFixed(2)}</span>
                      {quantity > 0 && (
                        <Badge content={quantity} color="#1677ff" />
                      )}
                    </div>
                    {menuItem.tags && menuItem.tags.length > 0 && (
                      <div className="menu-item-tags">
                        {menuItem.tags.map((tag) => (
                          <span
                            key={tag}
                            className="menu-item-tag"
                            style={{ backgroundColor: `${getTagColor(tag)}20`, color: getTagColor(tag) }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="cart-bottom-bar">
        <div className="cart-info" onClick={() => items.length > 0 && setShowCart(true)}>
          <div className="cart-icon">
            🛒
            {getTotalQuantity() > 0 && <span className="cart-count">{getTotalQuantity()}</span>}
          </div>
          <div className="cart-total">{getTotalAmount().toFixed(2)}</div>
        </div>
        <Button
          className="cart-button"
          color="primary"
          disabled={items.length === 0 || !table}
          onClick={handleSubmitOrder}
          loading={submitting}
        >
          下单
        </Button>
      </div>

      <Drawer
        visible={showCart}
        onClose={() => setShowCart(false)}
        position="bottom"
        title="购物车"
        style={{ '--height': '60vh' }}
      >
        <div style={{ padding: '16px', height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                购物车为空
              </div>
            ) : (
              items.map((item) => (
                <div key={item.menuItem.id} className="cart-drawer-item">
                  <div className="cart-drawer-item-info">
                    <div className="cart-drawer-item-name">{item.menuItem.name}</div>
                    <div className="cart-drawer-item-price">¥{item.menuItem.price.toFixed(2)}</div>
                  </div>
                  <div className="cart-drawer-item-controls">
                    <Stepper
                      value={item.quantity}
                      min={1}
                      max={99}
                      onChange={(value) => updateItemQuantity(item.menuItem.id, value as number)}
                    />
                    <Button
                      size="small"
                      color="danger"
                      fill="outline"
                      onClick={() => removeItem(item.menuItem.id)}
                    >
                      删除
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div style={{ marginTop: '16px' }}>
            <TextArea
              placeholder="备注信息（如：少辣、少糖等）"
              value={remark}
              onChange={(val) => setRemark(val)}
              rows={2}
            />
          </div>
          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontSize: '14px', color: '#666' }}>合计：</span>
              <span style={{ fontSize: '20px', color: '#f44336', fontWeight: 'bold' }}>
                ¥{getTotalAmount().toFixed(2)}
              </span>
            </div>
            <Button
              color="primary"
              size="large"
              disabled={items.length === 0}
              onClick={handleSubmitOrder}
              loading={submitting}
            >
              确认下单
            </Button>
          </div>
        </div>
      </Drawer>

      <Modal
        visible={showPrint}
        title="后厨打印"
        onClose={() => {
          setShowPrint(false);
          clearCart();
          navigate('/tables');
        }}
        content={
          <div>
            <div style={{ marginBottom: '16px', textAlign: 'center' }}>
              <Button color="primary" onClick={handlePrint}>
                打印小票
              </Button>
            </div>
            <div id="kitchen-print-area" className="print-area">
              {lastOrder && (
                <div className="receipt">
                  <div className="kitchen-title">【后厨联】</div>
                  <div className="kitchen-table">{lastOrder.tableNumber}号桌</div>
                  <div className="kitchen-time">
                    {new Date(lastOrder.createdAt).toLocaleString('zh-CN')}
                  </div>
                  <div className="receipt-divider"></div>
                  <div className="kitchen-items">
                    {lastOrder.items.map((item, index) => (
                      <div key={index} className="kitchen-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="kitchen-item-name">{item.menuItemName}</span>
                          <span className="kitchen-item-quantity">×{item.quantity}</span>
                        </div>
                        {item.remark && (
                          <div className="kitchen-item-remark">备注：{item.remark}</div>
                        )}
                      </div>
                    ))}
                  </div>
                  {lastOrder.remark && (
                    <>
                      <div className="receipt-divider"></div>
                      <div style={{ fontSize: '11px', padding: '4px 0' }}>
                        <ExclamationCircleOutline style={{ color: '#f44336', marginRight: '4px' }} />
                        <span style={{ color: '#f44336' }}>订单备注：{lastOrder.remark}</span>
                      </div>
                    </>
                  )}
                  <div className="receipt-footer">
                    订单号：{lastOrder.id.slice(-8)}
                  </div>
                </div>
              )}
            </div>
          </div>
        }
        footer={[
          <Button
            key="back"
            block
            onClick={() => {
              setShowPrint(false);
              clearCart();
              navigate('/tables');
            }}
          >
            返回桌位列表
          </Button>,
        ]}
      />
    </div>
  );
};

export default OrderPage;
