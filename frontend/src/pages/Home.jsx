import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { fetchData } from '../api/apiService';
import { Card, Row, Col, Button, Statistic, Carousel, Tag } from 'antd';
import { HeartOutlined, TrophyOutlined, TeamOutlined, DollarOutlined, RocketOutlined } from '@ant-design/icons';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [featuredCharities, setFeaturedCharities] = useState([]);
  const [stats, setStats] = useState({
    totalRaised: 125000,
    activePlayers: 847,
    monthlyPrize: 25000,
    charitiesSupported: 12
  });

  useEffect(() => {
    loadFeaturedCharities();
  }, []);

  const loadFeaturedCharities = async () => {
    try {
      const data = await fetchData('/charities/featured');
      setFeaturedCharities(data || []);
    } catch (error) {
      console.error('Error loading charities:', error);
    }
  };

  const steps = [
    { icon: <RocketOutlined />, title: 'Subscribe Monthly', desc: 'Choose monthly or yearly plan starting at just $20/month' },
    { icon: <TrophyOutlined />, title: 'Enter Your Scores', desc: 'Submit your last 5 golf scores in Stableford format' },
    { icon: <HeartOutlined />, title: 'Win Monthly Draws', desc: 'Get entered into monthly draws automatically' },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-500 to-green-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 sm:py-28">
          <div className="text-center animate-slide-up">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
              Play Golf, Support Charity,
              <br />
              <span className="text-yellow-300">Win Amazing Prizes</span>
            </h1>
            <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
              Join a community where every round of golf makes a difference. 
              Monthly draws, life-changing prizes, and supporting causes you care about.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated && (
                <Link to="/register">
                  <Button type="primary" size="large" className="bg-white text-green-600 h-12 px-8 font-semibold">
                    Start Your Journey →
                  </Button>
                </Link>
              )}
              <Link to="/charities">
                <Button size="large" className="border-white text-white hover:bg-white hover:text-green-600 h-12 px-8">
                  <HeartOutlined /> Explore Charities
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <Row gutter={[16, 16]}>
            <Col xs={12} sm={6}>
              <Statistic title="Total Donated" value={stats.totalRaised} prefix="$" suffix="+" className="text-center" />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic title="Active Players" value={stats.activePlayers} suffix="+" className="text-center" />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic title="Monthly Prize" value={stats.monthlyPrize} prefix="$" className="text-center" />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic title="Charities Supported" value={stats.charitiesSupported} className="text-center" />
            </Col>
          </Row>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <Row gutter={[24, 24]}>
            {steps.map((step, index) => (
              <Col xs={24} md={8} key={index}>
                <Card className="text-center h-full hover:shadow-xl transition-all">
                  <div className="text-5xl text-green-500 mb-4">{step.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.desc}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Prize Distribution */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Prize Distribution</h2>
          <Row gutter={[24, 24]} justify="center">
            <Col xs={24} sm={8}>
              <Card className="text-center border-2 border-yellow-400">
                <div className="text-3xl font-bold text-yellow-500 mb-2">5 Numbers</div>
                <div className="text-5xl font-bold text-green-600">40%</div>
                <p className="text-gray-600 mt-2">Jackpot (Rollover)</p>
                <Tag color="gold" className="mt-2">Rollover available</Tag>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="text-center">
                <div className="text-3xl font-bold text-gray-500 mb-2">4 Numbers</div>
                <div className="text-5xl font-bold text-green-600">35%</div>
                <p className="text-gray-600 mt-2">Split among winners</p>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-2">3 Numbers</div>
                <div className="text-5xl font-bold text-green-600">25%</div>
                <p className="text-gray-600 mt-2">Split among winners</p>
              </Card>
            </Col>
          </Row>
        </div>
      </section>

      {/* Featured Charities */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Featured Charities</h2>
          <p className="text-center text-gray-600 mb-12">Your subscription helps support these amazing causes</p>
          <Row gutter={[24, 24]}>
            {featuredCharities.slice(0, 3).map((charity) => (
              <Col xs={24} md={8} key={charity.id}>
                <Card
                  hoverable
                  cover={<img alt={charity.name} src={charity.image_url} className="h-48 object-cover" />}
                  className="h-full"
                >
                  <Card.Meta
                    title={charity.name}
                    description={
                      <>
                        <p className="text-gray-600 mb-2">{charity.description}</p>
                        {charity.is_featured && <Tag color="green">Featured</Tag>}
                      </>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
          <div className="text-center mt-8">
            <Link to="/charities">
              <Button type="primary" size="large" icon={<HeartOutlined />}>
                View All Charities
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="py-16 bg-gradient-to-r from-green-600 to-green-500 text-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Make a Difference?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of golfers who are playing for a cause and winning amazing prizes!
            </p>
            <Link to="/register">
              <Button size="large" className="bg-white text-green-600 h-12 px-8 font-semibold hover:bg-gray-100">
                Join Now - It's Free to Register
              </Button>
            </Link>
            <p className="mt-4 text-sm opacity-75">*Minimum 10% of subscription goes to charity</p>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;