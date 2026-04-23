import React, { useState, useEffect } from "react";
import { Card, Row, Col, Button, Tag, Spin, Modal, message, Statistic } from "antd";
import { CheckCircleOutlined, RocketOutlined, CrownOutlined, SafetyOutlined, CalendarOutlined } from "@ant-design/icons";
import { fetchData, postData } from "../api/apiService";
import { useAuth } from "../contexts/AuthContext";

const Subscription = () => {
  const [plans, setPlans] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plansData, statusData] = await Promise.all([
        fetchData("/subscription/plans"),
        fetchData("/subscription/status")
      ]);
      setPlans(plansData.plans || []);
      setCurrentSubscription(statusData.subscription);
    } catch (error) {
      console.error("Error loading subscription data:", error);
    }
    setLoading(false);
  };

  const handleSubscribe = (plan) => {
    setSelectedPlan(plan);
    setModalVisible(true);
  };

  const handleConfirmSubscription = async () => {
    setLoading(true);
    try {
      const response = await postData("/subscription/create", {
        plan_id: selectedPlan.id,
      });
      if (response.success) {
        message.success(response.subscription.message);
        loadData();
        setModalVisible(false);
      }
    } catch (error) {
      message.error("Subscription failed. Please try again.");
    }
    setLoading(false);
  };

  const handleCancelSubscription = async () => {
    Modal.confirm({
      title: "Cancel Subscription",
      content: "Are you sure you want to cancel your subscription? You will lose access to premium features.",
      onOk: async () => {
        try {
          const response = await postData("/subscription/cancel");
          if (response.success) {
            message.success("Subscription cancelled");
            loadData();
          }
        } catch (error) {
          message.error("Failed to cancel subscription");
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  const isSubscribed = currentSubscription?.is_active;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-xl text-gray-600">Join our community and start making a difference today</p>
        <p className="text-gray-500 mt-2">Minimum 10% of your subscription goes to charity</p>
      </div>

      {isSubscribed && (
        <Card className="mb-8 bg-green-50 border-green-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-green-800">Current Subscription</h3>
              <p className="text-green-700">You are on the <strong>{currentSubscription?.plan}</strong> plan</p>
              {currentSubscription?.end_date && (
                <p className="text-sm text-green-600">Renews on: {new Date(currentSubscription.end_date).toLocaleDateString()}</p>
              )}
            </div>
            <Button danger onClick={handleCancelSubscription}>Cancel Subscription</Button>
          </div>
        </Card>
      )}

      <Row gutter={24} justify="center">
        {plans.map((plan) => (
          <Col xs={24} md={12} lg={8} key={plan.id} className="mb-6">
            <Card className={`h-full hover:shadow-xl transition-all ${currentSubscription?.plan === plan.id ? "border-2 border-green-500" : ""}`}>
              {currentSubscription?.plan === plan.id && (
                <Tag color="success" className="absolute top-4 right-4">Current Plan</Tag>
              )}
              <div className="text-center">
                {plan.id === "monthly" ? (
                  <RocketOutlined className="text-5xl text-green-500 mb-4" />
                ) : (
                  <CrownOutlined className="text-5xl text-yellow-500 mb-4" />
                )}
                <h2 className="text-2xl font-bold mb-2">{plan.name}</h2>
                <div className="mb-4">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-gray-500">/{plan.id === "monthly" ? "month" : "year"}</span>
                </div>
                {plan.savings && <Tag color="green" className="mb-4">{plan.savings}</Tag>}
                <ul className="text-left mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="mb-2">
                      <CheckCircleOutlined className="text-green-500 mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  type={currentSubscription?.plan === plan.id ? "default" : "primary"}
                  size="large"
                  block
                  onClick={() => handleSubscribe(plan)}
                  disabled={currentSubscription?.plan === plan.id}
                >
                  {currentSubscription?.plan === plan.id ? "Current Plan" : "Subscribe Now"}
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="mt-12">
        <Card className="bg-green-50 text-center">
          <SafetyOutlined className="text-3xl text-green-500 mb-3" />
          <h3 className="text-xl font-semibold mb-2">100% Secure Payment</h3>
          <p className="text-gray-600">Your payment information is encrypted and secure. You can cancel anytime.</p>
          <div className="flex justify-center gap-4 mt-4">
            <Statistic title="Active Members" value={847} suffix="+" />
            <Statistic title="Charity Donated" value={125000} prefix="$" suffix="+" />
          </div>
        </Card>
      </div>

      <Modal
        title={`Subscribe to ${selectedPlan?.name} Plan`}
        open={modalVisible}
        onOk={handleConfirmSubscription}
        onCancel={() => setModalVisible(false)}
        confirmLoading={loading}
      >
        <p>You are about to subscribe to the <strong>{selectedPlan?.name}</strong> plan.</p>
        <p className="mt-2">Price: <strong>${selectedPlan?.price}/{selectedPlan?.id === "monthly" ? "month" : "year"}</strong></p>
        <p className="mt-2 text-green-600">
          <CheckCircleOutlined /> Minimum 10% will go to your chosen charity
        </p>
      </Modal>
    </div>
  );
};

export default Subscription;