import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Switch, message, Space, Popconfirm, Image, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { fetchData, postData, putData, deleteData } from '../../api/apiService';

const AdminCharities = () => {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCharity, setEditingCharity] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadCharities();
  }, []);

  const loadCharities = async () => {
    setLoading(true);
    try {
      const data = await fetchData('/admin/charities');
      setCharities(data || []);
    } catch (error) {
      message.error('Failed to load charities');
    }
    setLoading(false);
  };

  const handleSave = async (values) => {
    try {
      if (editingCharity) {
        await putData(`/admin/charities/${editingCharity.id}`, values);
        message.success('Charity updated');
      } else {
        await postData('/admin/charities', values);
        message.success('Charity created');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingCharity(null);
      loadCharities();
    } catch (error) {
      message.error('Failed to save charity');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteData(`/admin/charities/${id}`);
      message.success('Charity deleted');
      loadCharities();
    } catch (error) {
      message.error('Failed to delete charity');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true },
    { 
      title: 'Image', 
      dataIndex: 'image_url', 
      key: 'image',
      render: (url) => <Image src={url} width={50} height={50} className="object-cover rounded" fallback="https://picsum.photos/50/50" />
    },
    { 
      title: 'Featured', 
      dataIndex: 'is_featured', 
      key: 'featured',
      render: (featured) => featured ? <Switch checked disabled /> : <Switch checked={false} disabled />
    },
    { title: 'Total Raised', dataIndex: 'total_raised', key: 'total_raised', render: (val) => `$${val || 0}` },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => { setEditingCharity(record); form.setFieldsValue(record); setModalVisible(true); }}>Edit</Button>
          <Popconfirm title="Delete charity?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Charity Management</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingCharity(null); form.resetFields(); setModalVisible(true); }}>
          Add Charity
        </Button>
      </div>

      <Table columns={columns} dataSource={charities} rowKey="id" loading={loading} />

      <Modal
        title={editingCharity ? 'Edit Charity' : 'Add Charity'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); form.resetFields(); setEditingCharity(null); }}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="image_url" label="Image URL">
            <Input placeholder="https://picsum.photos/400/300" />
          </Form.Item>
          <Form.Item name="website" label="Website">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="is_featured" label="Featured" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="total_raised" label="Total Raised">
            <Input type="number" prefix="$" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Save Charity</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminCharities;