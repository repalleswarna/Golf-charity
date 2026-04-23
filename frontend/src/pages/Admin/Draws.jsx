import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, DatePicker, Select, Space, Tag, message, Card, Row, Col, Statistic, Tabs, InputNumber } from 'antd';
import { PlusOutlined, PlayCircleOutlined, EyeOutlined, CheckCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import { fetchData, postData, deleteData } from '../../api/apiService';
import dayjs from 'dayjs';

const AdminDraws = () => {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [simulateModalVisible, setSimulateModalVisible] = useState(false);
  const [selectedDraw, setSelectedDraw] = useState(null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [drawType, setDrawType] = useState('random');
  const [form] = Form.useForm();

  useEffect(() => {
    loadDraws();
  }, []);

  const loadDraws = async () => {
    setLoading(true);
    try {
      const data = await fetchData('/admin/draws');
      setDraws(data || []);
    } catch (error) {
      message.error('Failed to load draws');
    }
    setLoading(false);
  };

  const handleCreateDraw = async (values) => {
    try {
      await postData('/admin/draws', { draw_date: values.draw_date.format('YYYY-MM-DD') });
      message.success('Draw created successfully');
      setCreateModalVisible(false);
      form.resetFields();
      loadDraws();
    } catch (error) {
      message.error('Failed to create draw');
    }
  };

  const handleRunDraw = async (drawId, drawTypeValue) => {
    Modal.confirm({
      title: 'Run Draw',
      content: `This will run a ${drawTypeValue} draw and calculate winners. Continue?`,
      onOk: async () => {
        try {
          const response = await postData(`/admin/draws/${drawId}/run`, { drawType: drawTypeValue });
          message.success('Draw completed successfully!');
          setSimulationResult(response);
          loadDraws();
        } catch (error) {
          message.error('Failed to run draw');
        }
      }
    });
  };

  const handleSimulateDraw = async () => {
    if (!selectedDraw) return;
    try {
      const response = await postData(`/admin/draws/${selectedDraw.id}/simulate`, { drawType });
      setSimulationResult(response.simulation);
      setSimulateModalVisible(false);
      message.success('Simulation completed');
    } catch (error) {
      message.error('Failed to simulate draw');
    }
  };

  const handleDeleteDraw = async (drawId) => {
    Modal.confirm({
      title: 'Delete Draw',
      content: 'Are you sure you want to delete this draw?',
      onOk: async () => {
        try {
          await deleteData(`/admin/draws/${drawId}`);
          message.success('Draw deleted');
          loadDraws();
        } catch (error) {
          message.error('Failed to delete draw');
        }
      }
    });
  };

  const columns = [
    { title: 'Draw Date', dataIndex: 'draw_date', key: 'draw_date', render: (date) => new Date(date).toLocaleDateString() },
    { title: 'Winning Numbers', dataIndex: 'winning_numbers', key: 'winning_numbers', render: (nums) => nums?.join(', ') || 'Not run' },
    { title: 'Prize Pool', dataIndex: 'total_prize_pool', key: 'total_prize_pool', render: (val) => `$${val || 0}` },
    { title: 'Jackpot', dataIndex: 'jackpot_amount', key: 'jackpot_amount', render: (val) => `$${val || 0}` },
    {
      title: 'Status',
      dataIndex: 'is_published',
      key: 'status',
      render: (published) => (
        <Tag color={published ? 'green' : 'orange'}>
          {published ? 'Published' : 'Draft'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          {!record.is_published && (
            <>
              <Button size="small" icon={<PlayCircleOutlined />} onClick={() => handleRunDraw(record.id, 'random')}>Random</Button>
              <Button size="small" icon={<PlayCircleOutlined />} onClick={() => handleRunDraw(record.id, 'algorithmic')}>Algorithmic</Button>
              <Button size="small" icon={<EyeOutlined />} onClick={() => { setSelectedDraw(record); setSimulateModalVisible(true); }}>Simulate</Button>
              <Button size="small" icon={<DeleteOutlined />} danger onClick={() => handleDeleteDraw(record.id)}>Delete</Button>
            </>
          )}
          {record.winning_numbers && record.is_published && (
            <Tag color="green">Results Published</Tag>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Draw Management</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalVisible(true)}>
          Create Draw
        </Button>
      </div>

      {simulationResult && (
        <Card className="mb-4" title="Last Simulation Result">
          <Row gutter={16}>
            <Col span={8}><Statistic title="Winning Numbers" value={simulationResult.winningNumbers?.join(', ')} /></Col>
            <Col span={8}><Statistic title="Active Users" value={simulationResult.activeUsers} /></Col>
            <Col span={8}><Statistic title="Total Prize Pool" value={`$${simulationResult.totalPrizePool}`} /></Col>
          </Row>
          <div className="mt-3">
            <h4>Potential Winners:</h4>
            <Space>
              <Tag color="gold">5 Match: {simulationResult.potentialWinners?.match5 || 0}</Tag>
              <Tag color="blue">4 Match: {simulationResult.potentialWinners?.match4 || 0}</Tag>
              <Tag color="cyan">3 Match: {simulationResult.potentialWinners?.match3 || 0}</Tag>
            </Space>
          </div>
          <div className="mt-3">
            <h4>Estimated Prizes:</h4>
            <Space>
              <Tag color="gold">5 Match: ${simulationResult.estimatedPrizes?.match5?.toFixed(2) || 0}</Tag>
              <Tag color="blue">4 Match: ${simulationResult.estimatedPrizes?.match4?.toFixed(2) || 0}</Tag>
              <Tag color="cyan">3 Match: ${simulationResult.estimatedPrizes?.match3?.toFixed(2) || 0}</Tag>
            </Space>
          </div>
        </Card>
      )}

      <Table columns={columns} dataSource={draws} rowKey="id" loading={loading} />

      {/* Create Draw Modal */}
      <Modal title="Create Draw" open={createModalVisible} onCancel={() => setCreateModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleCreateDraw}>
          <Form.Item name="draw_date" label="Draw Date" rules={[{ required: true }]}>
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Create Draw</Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Simulate Draw Modal */}
      <Modal title="Simulate Draw" open={simulateModalVisible} onCancel={() => setSimulateModalVisible(false)} footer={null}>
        <div className="space-y-4">
          <div>
            <label className="block mb-2">Draw Type:</label>
            <Select value={drawType} onChange={setDrawType} className="w-full">
              <Select.Option value="random">Random Draw (Lottery Style)</Select.Option>
              <Select.Option value="algorithmic">Algorithmic Draw (Based on User Scores)</Select.Option>
            </Select>
          </div>
          <Button type="primary" onClick={handleSimulateDraw} block>Run Simulation</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDraws;