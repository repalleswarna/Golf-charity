import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Modal, Input, Space, message, Image, Select, Card, Statistic, Row, Col } from 'antd';
import { CheckOutlined, CloseOutlined, DollarOutlined, EyeOutlined, UploadOutlined } from '@ant-design/icons';
import { fetchData, putData } from '../../api/apiService';

const AdminWinners = () => {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(null);
  const [verifyStatus, setVerifyStatus] = useState('approved');
  const [adminNotes, setAdminNotes] = useState('');
  const [stats, setStats] = useState({ totalWinners: 0, totalPaid: 0, totalPending: 0, totalAmount: 0 });

  useEffect(() => {
    loadWinners();
  }, []);

  const loadWinners = async () => {
    setLoading(true);
    try {
      const data = await fetchData('/admin/winners');
      setWinners(data || []);
      
      // Calculate stats
      const totalWinners = data?.length || 0;
      const totalPaid = data?.filter(w => w.is_paid).length || 0;
      const totalPending = totalWinners - totalPaid;
      const totalAmount = data?.reduce((sum, w) => sum + (w.prize_amount || 0), 0) || 0;
      
      setStats({ totalWinners, totalPaid, totalPending, totalAmount });
    } catch (error) {
      message.error('Failed to load winners');
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    try {
      await putData(`/admin/winners/${selectedWinner.id}/verify`, {
        status: verifyStatus,
        admin_notes: adminNotes
      });
      message.success(`Winner ${verifyStatus === 'approved' ? 'approved' : 'rejected'}`);
      setVerifyModalVisible(false);
      setAdminNotes('');
      loadWinners();
    } catch (error) {
      message.error('Failed to verify winner');
    }
  };

  const handleViewProof = (winner) => {
    setSelectedWinner(winner);
    setViewModalVisible(true);
  };

  const columns = [
    { title: 'Name', dataIndex: ['profiles', 'full_name'], key: 'name', render: (text, record) => record.profiles?.full_name || 'N/A' },
    { title: 'Email', dataIndex: ['profiles', 'email'], key: 'email' },
    { title: 'Draw Date', dataIndex: ['draws', 'draw_date'], key: 'date', render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A' },
    { title: 'Match Type', dataIndex: 'match_type', key: 'match_type', render: (type) => <Tag color="gold">{type} Numbers</Tag> },
    { title: 'Prize Amount', dataIndex: 'prize_amount', key: 'prize_amount', render: (amt) => `$${amt}` },
    { 
      title: 'Status', 
      dataIndex: 'is_paid', 
      key: 'status',
      render: (paid) => (
        <Tag color={paid ? 'green' : 'orange'}>
          {paid ? 'Paid' : 'Pending'}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewProof(record)}>View Proof</Button>
          {!record.is_paid && (
            <Button type="primary" size="small" icon={<DollarOutlined />} onClick={() => { setSelectedWinner(record); setVerifyModalVisible(true); }}>
              Verify Payment
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Winner Verification</h1>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Total Winners" value={stats.totalWinners} prefix={<DollarOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Total Paid" value={stats.totalPaid} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Pending Payment" value={stats.totalPending} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Total Prize Amount" value={stats.totalAmount} prefix="$" />
          </Card>
        </Col>
      </Row>
      
      <Table columns={columns} dataSource={winners} rowKey="id" loading={loading} />

      {/* Verify Modal */}
      <Modal
        title="Verify Winner Payment"
        open={verifyModalVisible}
        onCancel={() => { setVerifyModalVisible(false); setAdminNotes(''); }}
        onOk={handleVerify}
      >
        <Space direction="vertical" className="w-full">
          <div>
            <strong>Winner:</strong> {selectedWinner?.profiles?.full_name || selectedWinner?.profiles?.email}
          </div>
          <div>
            <strong>Match Type:</strong> {selectedWinner?.match_type} Numbers
          </div>
          <div>
            <strong>Prize Amount:</strong> ${selectedWinner?.prize_amount}
          </div>
          <div>
            <strong>Status:</strong>
            <Select value={verifyStatus} onChange={setVerifyStatus} className="ml-2" style={{ width: 120 }}>
              <Select.Option value="approved">Approve</Select.Option>
              <Select.Option value="paid">Mark as Paid</Select.Option>
              <Select.Option value="rejected">Reject</Select.Option>
            </Select>
          </div>
          <div>
            <strong>Admin Notes:</strong>
            <Input.TextArea rows={3} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Add notes..." />
          </div>
        </Space>
      </Modal>

      {/* View Proof Modal */}
      <Modal
        title="Winner Proof"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[<Button key="close" onClick={() => setViewModalVisible(false)}>Close</Button>]}
      >
        {selectedWinner && (
          <div className="space-y-3">
            <div>
              <strong>Winner:</strong> {selectedWinner.profiles?.full_name || selectedWinner.profiles?.email}
            </div>
            <div>
              <strong>Prize Amount:</strong> ${selectedWinner.prize_amount}
            </div>
            <div>
              <strong>Proof of Score:</strong>
              {selectedWinner.proof_image_url ? (
                <Image src={selectedWinner.proof_image_url} className="mt-2 rounded" />
              ) : (
                <div className="text-gray-500 mt-2">No proof uploaded yet</div>
              )}
            </div>
            <div>
              <strong>Verification Status:</strong>
              <Tag color={selectedWinner.is_paid ? 'green' : 'orange'} className="ml-2">
                {selectedWinner.is_paid ? 'Paid' : 'Pending'}
              </Tag>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminWinners;