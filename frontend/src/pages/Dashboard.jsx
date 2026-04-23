import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { fetchData } from "../api/apiService";
import { Card, Row, Col, Statistic, Button, Tag, Progress, Spin, Empty, Tabs } from "antd";
import { 
  TrophyOutlined, 
  HeartOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  GiftOutlined
} from "@ant-design/icons";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [scores, setScores] = useState([]);
  const [charities, setCharities] = useState([]);
  const [drawEntries, setDrawEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upcomingDraws, setUpcomingDraws] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [scoresData, charitiesData, entriesData, statsData, drawsData] = await Promise.all([
        fetchData("/scores"),
        fetchData("/charities"),
        fetchData("/draws/my-entries"),
        fetchData("/profile/stats"),
        fetchData("/draws/upcoming")
      ]);
      setScores(scoresData || []);
      setCharities(charitiesData || []);
      setDrawEntries(entriesData || []);
      setStats(statsData?.stats);
      setUpcomingDraws(drawsData || []);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectedCharity = charities.find(c => c.id === profile?.charity_id);
  const totalWon = drawEntries.reduce((sum, entry) => sum + (entry.prize_amount || 0), 0);
  const pendingWinnings = drawEntries.filter(e => e.is_winner && !e.is_paid).reduce((sum, e) => sum + (e.prize_amount || 0), 0);
  const scoresCount = scores.length;
  const remainingScores = 5 - scoresCount;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  const subscriptionStatus = stats?.subscriptionStatus || "inactive";
  const isSubscribed = subscriptionStatus === "active";

  const items = [
    {
      key: "overview",
      label: "Overview",
      children: (
        <Row gutter={[16, 16]}>
          {/* Subscription Status */}
          <Col xs={24} md={12}>
            <Card className="h-full">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-gray-500 text-sm">Subscription Status</div>
                  <div className="text-2xl font-bold mt-1">
                    {isSubscribed ? (
                      <span className="text-green-600">Active</span>
                    ) : (
                      <span className="text-red-500">Inactive</span>
                    )}
                  </div>
                  {stats?.subscriptionEndDate && (
                    <div className="text-gray-500 text-sm mt-2">
                      Renews on: {new Date(stats.subscriptionEndDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <div className="text-4xl">
                  {isSubscribed ? <CheckCircleOutlined className="text-green-500" /> : <WarningOutlined className="text-red-500" />}
                </div>
              </div>
              {!isSubscribed && (
                <Link to="/subscription">
                  <Button type="primary" className="mt-4 w-full">Subscribe Now</Button>
                </Link>
              )}
            </Card>
          </Col>

          {/* Winnings Overview */}
          <Col xs={24} md={12}>
            <Card className="h-full">
              <Statistic
                title="Total Winnings"
                value={totalWon}
                prefix="$"
                valueStyle={{ color: "#10B981", fontSize: "28px" }}
              />
              {pendingWinnings > 0 && (
                <div className="mt-2 text-orange-500">
                  <DollarOutlined /> ${pendingWinnings} pending verification
                </div>
              )}
            </Card>
          </Col>

          {/* Score Entry */}
          <Col xs={24} md={12}>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-gray-500 text-sm">Scores Recorded</div>
                  <div className="text-2xl font-bold">{scoresCount}/5</div>
                </div>
                <Link to="/scores">
                  <Button type="primary">Manage Scores</Button>
                </Link>
              </div>
              <div className="mt-3">
                <Progress percent={(scoresCount / 5) * 100} showInfo={false} strokeColor="#10B981" />
                <div className="text-xs text-gray-500 mt-1">
                  {remainingScores > 0 ? `Add ${remainingScores} more score(s)` : "You have all 5 scores!"}
                </div>
              </div>
            </Card>
          </Col>

          {/* Charity Impact */}
          <Col xs={24} md={12}>
            <Card>
              <div className="flex items-center gap-3">
                <HeartOutlined className="text-3xl text-pink-500" />
                <div>
                  <div className="font-semibold">Supporting</div>
                  <div className="text-lg font-bold">{selectedCharity?.name || "No charity selected"}</div>
                  <div className="text-sm text-gray-500">{profile?.charity_percentage || 10}% of subscription goes to charity</div>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      key: "participation",
      label: "Participation",
      children: (
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <Card title="Draw Participation">
              <Row gutter={[16, 16]}>
                <Col xs={12}>
                  <Statistic title="Draws Entered" value={drawEntries.length} suffix="draws" />
                </Col>
                <Col xs={12}>
                  <Statistic
                    title="Winning Rate"
                    value={drawEntries.length ? ((drawEntries.filter(e => e.is_winner).length / drawEntries.length) * 100).toFixed(1) : 0}
                    suffix="%"
                  />
                </Col>
              </Row>
            </Card>
          </Col>

          <Col xs={24}>
            <Card title="Recent Winnings">
              {drawEntries.filter(e => e.is_winner).length === 0 ? (
                <Empty description="No winnings yet" />
              ) : (
                drawEntries.filter(e => e.is_winner).slice(0, 5).map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center py-2 border-b">
                    <div>
                      <Tag color="gold">{entry.match_type} Numbers Matched</Tag>
                      <div className="text-sm text-gray-500">
                        {entry.draws?.draw_date && new Date(entry.draws.draw_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">${entry.prize_amount}</div>
                      <Tag color={entry.is_paid ? "green" : "orange"}>{entry.is_paid ? "Paid" : "Pending"}</Tag>
                    </div>
                  </div>
                ))
              )}
            </Card>
          </Col>
        </Row>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Welcome back, {user?.email?.split("@")[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's your golf charity performance overview</p>
      </div>

      <Tabs items={items} defaultActiveKey="overview" />
    </div>
  );
};

export default Dashboard;