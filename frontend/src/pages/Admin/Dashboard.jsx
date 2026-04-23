import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Spin, Table, Tag, Progress } from 'antd';
import { 
  UserOutlined, 
  DollarOutlined, 
  HeartOutlined, 
  TrophyOutlined,
  RiseOutlined,
  TeamOutlined,
  GiftOutlined
} from '@ant-design/icons';
import { fetchData } from '../../api/apiService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentDraws, setRecentDraws] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, drawsData] = await Promise.all([
        fetchData('/admin/stats'),
        fetchData('/admin/users?limit=5'),
        fetchData('/admin/draws?limit=5')
      ]);
      setStats(statsData);
      setRecentUsers(usersData.users || []);
      setRecentDraws(drawsData || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
    setLoading(false);
  };

  const userColumns = [
    { title: 'Name', dataIndex: 'full_name', key: 'name', render: (text) => text || 'N/A' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { 
      title: 'Status', 
      dataIndex: 'subscription_status', 
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status || 'inactive'}
        </Tag>
      )
    },
  ];

  const drawColumns = [
    { title: 'Draw Date', dataIndex: 'draw_date', key: 'date', render: (date) => new Date(date).toLocaleDateString() },
    { title: 'Prize Pool', dataIndex: 'total_prize_pool', key: 'pool', render: (val) => `$${val || 0}` },
    { 
      title: 'Status', 
      dataIndex: 'is_published', 
      key: 'status',
      render: (pub) => <Tag color={pub ? 'green' : 'orange'}>{pub ? 'Published' : 'Draft'}</Tag>
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  const subscriptionProgress = (stats.activeSubscriptions / stats.totalUsers) * 100 || 0;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      
      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Total Users"
              value={stats.totalUsers || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
            <Progress percent={subscriptionProgress} size="small" className="mt-2" />
            <div className="text-xs text-gray-500 mt-1">{stats.activeSubscriptions || 0} active subscriptions</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Total Prize Pool"
              value={stats.totalPrizePool || 0}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Total Donated to Charity"
              value={stats.totalDonated || 0}
              prefix={<HeartOutlined />}
              precision={2}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Total Winners"
              value={stats.totalWinners || 0}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Monthly Active Users"
              value={stats.monthlyActive || 0}
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#13c2c2' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Total Draws"
              value={recentDraws.length || 0}
              prefix={<GiftOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Recent Tables */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Recent Users" className="h-full">
            <Table
              columns={userColumns}
              dataSource={recentUsers}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Recent Draws" className="h-full">
            <Table
              columns={drawColumns}
              dataSource={recentDraws}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;