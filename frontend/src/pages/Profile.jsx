import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchData, putData, postData } from '../api/apiService';
import { Card, Form, Input, Button, Tabs, message, Avatar, Row, Col, Statistic, Modal, Spin, Upload } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, HomeOutlined, LockOutlined, TrophyOutlined, GiftOutlined, HeartOutlined, CameraOutlined } from '@ant-design/icons';

const Profile = () => {
  const { user, profile, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [changePasswordVisible, setChangePasswordVisible] = useState(false);
  const [stats, setStats] = useState(null);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadStats();
    if (profile) {
      form.setFieldsValue({
        full_name: profile.full_name,
        phone: profile.phone,
        address: profile.address,
      });
      setAvatarUrl(profile.avatar_url);
    }
  }, [profile]);

  const loadStats = async () => {
    try {
      const data = await fetchData('/profile/stats');
      setStats(data.stats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleUploadAvatar = async (file) => {
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64String = reader.result;
        const response = await postData('/profile/upload-avatar', {
          avatar: base64String
        });
        if (response.success) {
          setAvatarUrl(response.avatar_url);
          message.success('Profile picture updated successfully!');
        }
      };
    } catch (error) {
      message.error('Failed to upload profile picture');
    }
    setUploading(false);
    return false;
  };

  const handleUpdateProfile = async (values) => {
    setLoading(true);
    try {
      const profileData = {
        ...values,
        avatar_url: avatarUrl
      };
      const response = await putData('/profile/me', profileData);
      if (response.success) {
        await updateProfile(response.profile);
        message.success('Profile updated successfully!');
      }
    } catch (error) {
      message.error('Failed to update profile');
    }
    setLoading(false);
  };

  const handleChangePassword = async (values) => {
    if (values.new_password !== values.confirm_password) {
      message.error('Passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      const response = await postData('/profile/change-password', {
        current_password: values.current_password,
        new_password: values.new_password
      });
      if (response.success) {
        message.success('Password changed successfully!');
        setChangePasswordVisible(false);
        passwordForm.resetFields();
      }
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to change password');
    }
    setLoading(false);
  };

  const items = [
    {
      key: '1',
      label: <span><UserOutlined /> Personal Info</span>,
      children: (
        <Form form={form} layout="vertical" onFinish={handleUpdateProfile}>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="full_name" label="Full Name" rules={[{ required: true, message: 'Please enter your full name' }]}>
                <Input prefix={<UserOutlined />} placeholder="Enter your full name" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="phone" label="Phone Number">
                <Input prefix={<PhoneOutlined />} placeholder="Enter your phone number" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="address" label="Address">
                <Input.TextArea rows={3} placeholder="Enter your address" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>Update Profile</Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: '2',
      label: <span><LockOutlined /> Security</span>,
      children: (
        <div>
          <Button type="primary" onClick={() => setChangePasswordVisible(true)} icon={<LockOutlined />}>
            Change Password
          </Button>
        </div>
      ),
    },
  ];

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Row gutter={24}>
        {/* Profile Header */}
        <Col xs={24} md={8}>
          <Card className="text-center">
            <div className="relative inline-block mb-4">
              <Avatar size={100} src={avatarUrl} icon={<UserOutlined />} />
              <Upload
                name="avatar"
                maxCount={1}
                beforeUpload={handleUploadAvatar}
                showUploadList={false}
              >
                <Button 
                  icon={<CameraOutlined />} 
                  shape="circle" 
                  size="large"
                  loading={uploading}
                  className="absolute -bottom-2 -right-2"
                />
              </Upload>
            </div>
            <h2 className="text-xl font-semibold mb-2">{profile?.full_name || user?.email?.split('@')[0]}</h2>
            <p className="text-gray-500 mb-4">{user?.email}</p>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.drawsEntered}</div>
                <div className="text-sm text-gray-500">Draws Entered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">${stats.totalWon}</div>
                <div className="text-sm text-gray-500">Total Won</div>
              </div>
              <div className="text-center col-span-2">
                <div className={`text-2xl font-bold ${stats.subscriptionStatus === 'active' ? 'text-green-600' : 'text-red-500'}`}>
                  {stats.subscriptionStatus === 'active' ? 'Active' : 'Inactive'}
                </div>
                <div className="text-sm text-gray-500">Subscription Status</div>
              </div>
            </div>
          </Card>
        </Col>

        {/* Profile Edit Form */}
        <Col xs={24} md={16}>
          <Card>
            <Tabs items={items} />
          </Card>
        </Col>
      </Row>

      {/* Change Password Modal */}
      <Modal
        title="Change Password"
        open={changePasswordVisible}
        onCancel={() => {
          setChangePasswordVisible(false);
          passwordForm.resetFields();
        }}
        footer={null}
      >
        <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item name="current_password" label="Current Password" rules={[{ required: true, message: 'Please enter your current password' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Current password" />
          </Form.Item>
          <Form.Item name="new_password" label="New Password" rules={[
            { required: true, message: 'Please enter new password' },
            { min: 6, message: 'Password must be at least 6 characters' }
          ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="New password" />
          </Form.Item>
          <Form.Item name="confirm_password" label="Confirm Password" rules={[
            { required: true, message: 'Please confirm your password' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('new_password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Passwords do not match'));
              },
            }),
          ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Confirm password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>Change Password</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Profile;