import React, { useState, useEffect } from "react";
import { Card, Table, Tag, Statistic, Row, Col, Spin, Empty, Tabs } from "antd";
import { TrophyOutlined, GiftOutlined, CalendarOutlined, DollarOutlined } from "@ant-design/icons";
import { fetchData } from "../api/apiService";

const Draws = () => {
  const [draws, setDraws] = useState([]);
  const [myEntries, setMyEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [drawsData, entriesData] = await Promise.all([
        fetchData("/draws"),
        fetchData("/draws/my-entries")
      ]);
      setDraws(drawsData || []);
      setMyEntries(entriesData || []);
    } catch (error) {
      console.error("Error loading draws:", error);
    }
    setLoading(false);
  };

  const totalWon = myEntries.filter(e => e.is_winner).reduce((sum, e) => sum + (e.prize_amount || 0), 0);
  const pendingWinnings = myEntries.filter(e => e.is_winner && !e.is_paid).reduce((sum, e) => sum + (e.prize_amount || 0), 0);

  const columns = [
    { title: "Draw Date", dataIndex: "draw_date", key: "date", render: (date) => new Date(date).toLocaleDateString() },
    { title: "Winning Numbers", dataIndex: "winning_numbers", key: "numbers", render: (nums) => nums?.join(", ") || "Not yet drawn" },
    { title: "Prize Pool", dataIndex: "total_prize_pool", key: "pool", render: (val) => `$${val || 0}` },
    { title: "Jackpot", dataIndex: "jackpot_amount", key: "jackpot", render: (val) => `$${val || 0}` },
    { title: "Status", dataIndex: "is_published", key: "status", render: (pub) => <Tag color={pub ? "green" : "orange"}>{pub ? "Published" : "Upcoming"}</Tag> },
  ];

  const winnerColumns = [
    { title: "Draw Date", dataIndex: ["draws", "draw_date"], key: "date", render: (date) => date ? new Date(date).toLocaleDateString() : "N/A" },
    { title: "Match Type", dataIndex: "match_type", key: "type", render: (type) => <Tag color="gold">{type} Numbers</Tag> },
    { title: "Prize", dataIndex: "prize_amount", key: "prize", render: (amt) => `$${amt}` },
    { title: "Status", dataIndex: "is_paid", key: "status", render: (paid) => <Tag color={paid ? "green" : "orange"}>{paid ? "Paid" : "Pending"}</Tag> },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  const items = [
    {
      key: "all",
      label: "All Draws",
      children: <Table columns={columns} dataSource={draws} rowKey="id" pagination={false} />,
    },
    {
      key: "my",
      label: "My Participation",
      children: (
        <>
          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={12} md={8}>
              <Card><Statistic title="Draws Entered" value={myEntries.length} prefix={<CalendarOutlined />} /></Card>
            </Col>
            <Col xs={12} md={8}>
              <Card><Statistic title="Total Won" value={totalWon} prefix="$" valueStyle={{ color: "#10B981" }} /></Card>
            </Col>
            <Col xs={24} md={8}>
              <Card><Statistic title="Pending Payment" value={pendingWinnings} prefix="$" valueStyle={{ color: "#FAAD14" }} /></Card>
            </Col>
          </Row>
          <Table columns={winnerColumns} dataSource={myEntries.filter(e => e.is_winner)} rowKey="id" pagination={false} />
          {myEntries.filter(e => e.is_winner).length === 0 && <Empty description="No winnings yet. Keep playing!" />}
        </>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Monthly Draws</h1>
      <p className="text-gray-500 mb-6">Check draw results and your participation history</p>

      <Card className="mb-6 bg-gradient-to-r from-green-500 to-green-600 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Next Draw</h2>
          <p className="text-lg">Coming soon - Submit your scores to participate!</p>
          <div className="flex justify-center gap-8 mt-4">
            <div><div className="text-2xl font-bold">40%</div><div>Jackpot</div></div>
            <div><div className="text-2xl font-bold">35%</div><div>Second Prize</div></div>
            <div><div className="text-2xl font-bold">25%</div><div>Third Prize</div></div>
          </div>
        </div>
      </Card>

      <Tabs items={items} defaultActiveKey="all" />
    </div>
  );
};

export default Draws;