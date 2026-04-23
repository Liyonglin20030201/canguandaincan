import React, { useEffect, useState } from 'react';
import {
  NavBar,
  Grid,
  Modal,
  Toast,
  Button,
  Form,
  Input,
  Selector,
  Space,
} from 'antd-mobile';
import { Table, TableStatus } from '../types';
import { tableApi } from '../services/api';
import { useCartStore } from '../stores/cartStore';
import { useNavigate } from 'react-router-dom';

const statusOptions = [
  { value: TableStatus.AVAILABLE, label: '空闲' },
  { value: TableStatus.OCCUPIED, label: '占用' },
  { value: TableStatus.RESERVED, label: '预定' },
  { value: TableStatus.CLEANING, label: '清洁中' },
];

const getStatusLabel = (status: TableStatus): string => {
  const option = statusOptions.find((o) => o.value === status);
  return option?.label || status;
};

const getStatusColor = (status: TableStatus): string => {
  switch (status) {
    case TableStatus.AVAILABLE:
      return '#4caf50';
    case TableStatus.OCCUPIED:
      return '#f44336';
    case TableStatus.RESERVED:
      return '#ff9800';
    case TableStatus.CLEANING:
      return '#2196f3';
    default:
      return '#999';
  }
};

const TablesPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(false);
  const [areas, setAreas] = useState<string[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('全部');
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { setTable } = useCartStore();

  const loadTables = async () => {
    setLoading(true);
    try {
      const res = await tableApi.getAll();
      setTables(res.data);
      const areaSet = new Set<string>();
      res.data.forEach((t) => areaSet.add(t.area));
      setAreas(['全部', ...Array.from(areaSet)]);
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '加载桌位列表失败',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const filteredTables =
    selectedArea === '全部'
      ? tables
      : tables.filter((t) => t.area === selectedArea);

  const handleAddTable = async (values: any) => {
    try {
      const seatCount = parseInt(values.seatCount, 10);
      if (isNaN(seatCount) || seatCount < 1) {
        Toast.show({
          icon: 'fail',
          content: '请输入有效的座位数',
        });
        return;
      }

      await tableApi.create({
        number: values.number,
        seatCount: seatCount,
        status: TableStatus.AVAILABLE,
        area: values.area,
        remark: values.remark,
      });
      Toast.show({
        icon: 'success',
        content: '添加成功',
      });
      setShowAddModal(false);
      form.resetFields();
      loadTables();
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '添加失败',
      });
    }
  };

  const handleOpenTable = async (table: Table) => {
    if (table.status !== TableStatus.AVAILABLE) {
      Toast.show({
        icon: 'fail',
        content: '该桌位不可开台',
      });
      return;
    }
    try {
      const res = await tableApi.openTable(table.id);
      setTable(res.data);
      navigate('/order');
    } catch (error) {
      Toast.show({
        icon: 'fail',
        content: '开台失败',
      });
    }
  };

  const handleCloseTable = async (table: Table) => {
    if (table.status !== TableStatus.OCCUPIED) {
      Toast.show({
        icon: 'fail',
        content: '该桌位无需结账',
      });
      return;
    }
    navigate(`/checkout/${table.id}`);
  };

  const handleTableClick = (table: Table) => {
    setSelectedTable(table);
    setShowDetailModal(true);
  };

  return (
    <div className="app-container">
      <NavBar
        back={null}
        right={
          <Button size="small" onClick={() => setShowAddModal(true)}>
            + 添加桌位
          </Button>
        }
      >
        桌位管理
      </NavBar>

      <div className="area-filter">
        {areas.map((area) => (
          <div
            key={area}
            className={`area-filter-item ${selectedArea === area ? 'active' : ''}`}
            onClick={() => setSelectedArea(area)}
          >
            {area}
          </div>
        ))}
      </div>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>加载中...</div>
        ) : (
          <Grid columns={3} gap={12} style={{ padding: '12px' }}>
            {filteredTables.map((table) => (
              <Grid.Item key={table.id}>
                <div
                  className={`table-card ${table.status}`}
                  onClick={() => handleTableClick(table)}
                >
                  <div className="table-number">{table.number}号</div>
                  <span
                    className={`table-status ${table.status}`}
                    style={{ backgroundColor: getStatusColor(table.status) }}
                  >
                    {getStatusLabel(table.status)}
                  </span>
                  <div className="table-seats">{table.seatCount}人座</div>
                </div>
              </Grid.Item>
            ))}
          </Grid>
        )}
      </div>

      <Modal
        visible={showAddModal}
        title="添加桌位"
        onClose={() => setShowAddModal(false)}
        content={
          <Form
            form={form}
            layout="horizontal"
            onFinish={handleAddTable}
            initialValues={{ area: '大厅' }}
          >
            <Form.Item
              name="number"
              label="桌号"
              rules={[{ required: true, message: '请输入桌号' }]}
            >
              <Input placeholder="请输入桌号，如：A1" />
            </Form.Item>
            <Form.Item
              name="seatCount"
              label="座位数"
              rules={[{ required: true, message: '请输入座位数' }]}
            >
              <Input type="number" placeholder="请输入座位数" />
            </Form.Item>
            <Form.Item
              name="area"
              label="区域"
              rules={[{ required: true, message: '请输入区域' }]}
            >
              <Input placeholder="如：大厅、包间A" />
            </Form.Item>
            <Form.Item name="remark" label="备注">
              <Input placeholder="备注信息" />
            </Form.Item>
            <Form.Item>
              <Button block type="submit" color="primary">
                添加
              </Button>
            </Form.Item>
          </Form>
        }
      />

      <Modal
        visible={showDetailModal}
        title={`桌位详情 - ${selectedTable?.number}号`}
        onClose={() => setShowDetailModal(false)}
        content={
          <div style={{ padding: '16px 0' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <span>桌号：</span>
              <span style={{ fontWeight: 'bold' }}>{selectedTable?.number}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <span>座位数：</span>
              <span>{selectedTable?.seatCount}人</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <span>状态：</span>
              <span
                style={{
                  color: selectedTable ? getStatusColor(selectedTable.status) : '#999',
                  fontWeight: 'bold',
                }}
              >
                {selectedTable && getStatusLabel(selectedTable.status)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <span>区域：</span>
              <span>{selectedTable?.area}</span>
            </div>
            {selectedTable?.remark && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}
              >
                <span>备注：</span>
                <span>{selectedTable.remark}</span>
              </div>
            )}
          </div>
        }
        footer={[
          <Button
            key="open"
            block
            color="primary"
            disabled={selectedTable?.status !== TableStatus.AVAILABLE}
            onClick={() => {
              if (selectedTable) {
                setShowDetailModal(false);
                handleOpenTable(selectedTable);
              }
            }}
          >
            开台点餐
          </Button>,
          <Button
            key="checkout"
            block
            color="warning"
            disabled={selectedTable?.status !== TableStatus.OCCUPIED}
            onClick={() => {
              if (selectedTable) {
                setShowDetailModal(false);
                handleCloseTable(selectedTable);
              }
            }}
          >
            结账
          </Button>,
        ]}
      />
    </div>
  );
};

export default TablesPage;
