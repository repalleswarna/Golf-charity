import React, { useState, useEffect } from "react";
import { Card, Table, Button, Modal, Form, Input, DatePicker, message, Tag, Space, Statistic, Row, Col, InputNumber } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, TrophyOutlined } from "@ant-design/icons";
import { fetchData, postData, putData, deleteData } from "../api/apiService";
import dayjs from "dayjs";

const Scores = () => {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingScore, setEditingScore] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadScores();
  }, []);

  const loadScores = async () => {
    setLoading(true);
    try {
      const data = await fetchData("/scores");
      setScores(data || []);
    } catch (error) {
      message.error("Failed to load scores");
    }
    setLoading(false);
  };

  const handleSave = async (values) => {
    const scoreData = {
      score: values.score,
      score_date: values.score_date.format("YYYY-MM-DD")
    };

    try {
      if (editingScore) {
        await putData(`/scores/${editingScore.id}`, scoreData);
        message.success("Score updated");
      } else {
        await postData("/scores", scoreData);
        message.success("Score added");
      }
      setModalVisible(false);
      form.resetFields();
      setEditingScore(null);
      loadScores();
    } catch (error) {
      message.error(error.response?.data?.error || "Failed to save score");
    }
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: "Delete Score",
      content: "Are you sure you want to delete this score?",
      onOk: async () => {
        try {
          await deleteData(`/scores/${id}`);
          message.success("Score deleted");
          loadScores();
        } catch (error) {
          message.error("Failed to delete score");
        }
      }
    });
  };

  const columns = [
    { title: "Score", dataIndex: "score", key: "score", render: (score) => <span className="text-2xl font-bold text-green-600">{score}</span> },
    { title: "Date", dataIndex: "score_date", key: "date", render: (date) => new Date(date).toLocaleDateString() },
    { title: "Added On", dataIndex: "created_at", key: "created", render: (date) => new Date(date).toLocaleDateString() },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => { setEditingScore(record); form.setFieldsValue({ score: record.score, score_date: dayjs(record.score_date) }); setModalVisible(true); }}>Edit</Button>
          <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)}>Delete</Button>
        </Space>
      ),
    },
  ];

  const averageScore = scores.length ? (scores.reduce((sum, s) => sum + s.score, 0) / scores.length).toFixed(1) : 0;
  const bestScore = scores.length ? Math.min(...scores.map(s => s.score)) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Golf Scores</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingScore(null); form.resetFields(); setModalVisible(true); }} size="large">
          Add Score
        </Button>
      </div>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Scores Recorded" value={scores.length} suffix="/ 5" />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Average Score" value={averageScore} prefix={<TrophyOutlined />} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Best Score" value={bestScore} valueStyle={{ color: "#10B981" }} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Remaining" value={5 - scores.length} suffix="spots" />
          </Card>
        </Col>
      </Row>

      <Card title="Score History" className="mb-6">
        <Table columns={columns} dataSource={scores} rowKey="id" loading={loading} pagination={false} />
      </Card>

      <Card className="bg-blue-50">
        <div className="flex items-center gap-3">
          <div className="text-3xl">💡</div>
          <div>
            <p className="font-semibold">Score Management Tips:</p>
            <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
              <li>Only your last 5 scores are kept</li>
              <li>Adding a new score removes the oldest one automatically</li>
              <li>Scores range from 1-45 (Stableford format)</li>
              <li>Your scores are used for monthly prize draws</li>
            </ul>
          </div>
        </div>
      </Card>

      <Modal
        title={editingScore ? "Edit Score" : "Add New Score"}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingScore(null); form.resetFields(); }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="score" label="Score" rules={[{ required: true, message: "Please enter score" }]}>
            <InputNumber min={1} max={45} placeholder="Enter score (1-45)" className="w-full" />
          </Form.Item>
          <Form.Item name="score_date" label="Date" rules={[{ required: true, message: "Please select date" }]}>
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Save Score</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Scores;