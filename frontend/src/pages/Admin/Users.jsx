import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Tag, Modal, Form, Select, message, Avatar, Popconfirm, Tooltip } from 'antd';
import { SearchOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons';
import { fetchData, putData, deleteData } from '../../api/apiService';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadUsers();
  }, [pagination.current, pagination.pageSize, searchText]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchData('/admin/users', {
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText
      });
      setUsers(data.users || []);
      setPagination(prev => ({ ...prev, total: data.pagination?.total || 0 }));
    } catch (error) {
      message.error('Failed to load users');
    }
    setLoading(false);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    form.setFieldsValue({
      full_name: user.full_name,
      subscription_status: user.subscription_status,
      subscription_plan: user.subscription_plan,
      charity_percentage: user.charity_percentage,
    });
    setEditModalVisible(true);
  };

  const handleView = (user) => {
    setSelectedUser(user);
    setViewModalVisible(true);
  };

  const handleUpdate = async (values) => {
    try {
      await putData(`/admin/users/${selectedUser.id}`, values);
      message.success('User updated successfully');
      setEditModalVisible(false);
      loadUsers();
    } catch (error) {
      message.error('Failed to update user');
    }
  };

  const handleDelete = async (userId) => {
    try {
      await deleteData(`/admin/users/${userId}`);
      message.success('User deleted successfully');
      loadUsers();
    } catch (error) {
      message.error('Failed to delete user');
    }
  };

  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div className="font-semibold">{record.full_name || 'N/A'}</div>
            <div className="text-sm text-gray-500">{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Subscription',
      dataIndex: 'subscription_status',
      key: 'subscription_status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : status === 'cancelled' ? 'orange' : 'red'}>
          {status || 'inactive'}
        </Tag>
      ),
    },
    {
      title: 'Plan',
      dataIndex: 'subscription_plan',
      key: 'subscription_plan',
      render: (plan) => plan || 'None',
    },
    {
      title: 'Charity %',
      dataIndex: 'charity_percentage',
      key: 'charity_percentage',
      render: (percent) => `${percent || 10}%`,
    },
    {
      title: 'Joined',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button icon={<EyeOutlined />} onClick={() => handleView(record)} />
          </Tooltip>
          <Tooltip title="Edit User">
            <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Popconfirm title="Delete user?" onConfirm={() => handleDelete(record.id)}>
            <Tooltip title="Delete User">
              <Button icon={<DeleteOutlined />} danger />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">User Management</h1>
        <Space>
          <Input
            placeholder="Search users..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Button icon={<ReloadOutlined />} onClick={loadUsers}>Refresh</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={(pagination) => setPagination(pagination)}
      />

      {/* Edit Modal */}
      <Modal
        title="Edit User"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleUpdate}>
          <Form.Item name="full_name" label="Full Name">
            <Input />
          </Form.Item>
          <Form.Item name="subscription_status" label="Subscription Status">
            <Select>
              <Select.Option value="active">Active</Select.Option>
              <Select.Option value="inactive">Inactive</Select.Option>
              <Select.Option value="cancelled">Cancelled</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="subscription_plan" label="Subscription Plan">
            <Select>
              <Select.Option value="monthly">Monthly</Select.Option>
              <Select.Option value="yearly">Yearly</Select.Option>
              <Select.Option value="">None</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="charity_percentage" label="Charity Percentage">
            <Input type="number" min="10" max="100" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Update</Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="User Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[<Button key="close" onClick={() => setViewModalVisible(false)}>Close</Button>]}
      >
        {selectedUser && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar size={64} icon={<UserOutlined />} />
              <div>
                <h3 className="text-lg font-semibold">{selectedUser.full_name || 'N/A'}</h3>
                <p className="text-gray-500">{selectedUser.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-sm text-gray-500">Subscription Status</div>
                <Tag color={selectedUser.subscription_status === 'active' ? 'green' : 'red'}>
                  {selectedUser.subscription_status || 'inactive'}
                </Tag>
              </div>
              <div>
                <div className="text-sm text-gray-500">Subscription Plan</div>
                <div>{selectedUser.subscription_plan || 'None'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Charity Percentage</div>
                <div>{selectedUser.charity_percentage || 10}%</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Joined Date</div>
                <div>{new Date(selectedUser.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsers;