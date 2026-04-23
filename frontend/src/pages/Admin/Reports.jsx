import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Spin, Select, Tag, Empty } from 'antd';
import { DollarOutlined, UserOutlined, HeartOutlined, TrophyOutlined, RiseOutlined, TeamOutlined } from '@ant-design/icons';
import { fetchData } from '../../api/apiService';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

const AdminReports = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState(null);
  const [reportType, setReportType] = useState('summary');

  useEffect(() => {
    loadReports();
  }, [dateRange, reportType]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateRange) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }
      params.type = reportType;
      const data = await fetchData('/admin/reports', params);
      setReports(data);
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  const subscriptionData = [
    { key: '1', metric: 'Total Subscriptions', value: reports?.summary?.totalSubscriptions || 0 },
    { key: '2', metric: 'Active Subscriptions', value: reports?.summary?.activeSubscriptions || 0 },
    { key: '3', metric: 'Monthly Plan Users', value: reports?.summary?.monthlyPlan || 0 },
    { key: '4', metric: 'Yearly Plan Users', value: reports?.summary?.yearlyPlan || 0 },
  ];

  const growthData = Object.entries(reports?.userGrowth || {}).map(([month, count]) => ({
    month,
    users: count
  })).slice(-6);

  const growthColumns = [
    { title: 'Month', dataIndex: 'month', key: 'month' },
    { title: 'New Users', dataIndex: 'users', key: 'users' },
  ];

  const charityColumns = [
    { title: 'Charity Name', dataIndex: 'name', key: 'name' },
    { title: 'Total Raised', dataIndex: 'totalRaised', key: 'totalRaised', render: (val) => `$${val?.toLocaleString() || 0}` },
    { title: 'Featured', dataIndex: 'isFeatured', key: 'featured', render: (featured) => featured ? <Tag color="green">Yes</Tag> : <Tag>No</Tag> },
  ];

  const charityData = reports?.charities?.map(c => ({
    key: c.name,
    name: c.name,
    totalRaised: c.totalRaised,
    isFeatured: c.isFeatured
  })) || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Reports & Analytics</h1>
        <div className="flex gap-3">
          <Select value={reportType} onChange={setReportType} style={{ width: 150 }}>
            <Select.Option value="summary">Summary</Select.Option>
            <Select.Option value="detailed">Detailed</Select.Option>
          </Select>
          <RangePicker onChange={setDateRange} />
        </div>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Total Revenue" 
              value={reports?.summary?.totalSubscriptions * 20 || 0} 
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Total Users" 
              value={reports?.summary?.totalSubscriptions || 0} 
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Charity Donated" 
              value={reports?.charities?.reduce((sum, c) => sum + (c.totalRaised || 0), 0) || 0}
              prefix={<HeartOutlined />}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Total Winners" 
              value={reports?.draws?.length || 0} 
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Subscription Overview */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card title="Subscription Overview">
            <Table 
              columns={[
                { title: 'Metric', dataIndex: 'metric', key: 'metric' },
                { title: 'Value', dataIndex: 'value', key: 'value' },
              ]} 
              dataSource={subscriptionData} 
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="User Growth (Last 6 Months)">
            {growthData.length > 0 ? (
              <Table 
                columns={growthColumns} 
                dataSource={growthData} 
                pagination={false}
                size="small"
              />
            ) : (
              <Empty description="No growth data available" />
            )}
          </Card>
        </Col>
      </Row>

      {/* Charity Contributions */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24}>
          <Card title="Charity Contributions">
            <Table 
              columns={charityColumns} 
              dataSource={charityData} 
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* Recent Draws */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Recent Draws">
            <Table
              dataSource={reports?.draws || []}
              columns={[
                { title: 'Date', dataIndex: 'date', key: 'date' },
                { title: 'Prize Pool', dataIndex: 'prizePool', key: 'prizePool', render: (val) => `$${val}` },
                { title: 'Jackpot', dataIndex: 'jackpot', key: 'jackpot', render: (val) => `$${val}` },
                { title: 'Winning Numbers', dataIndex: 'winningNumbers', key: 'winningNumbers', render: (nums) => nums?.join(', ') || 'N/A' },
              ]}
              rowKey="date"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminReports;