import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { fetchData } from "../api/apiService";
import { Form, Input, Button, Card, Select, Slider, message } from "antd";
import { UserOutlined, MailOutlined, LockOutlined, HeartOutlined, EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";

const Register = () => {
  const [form] = Form.useForm();
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCharities, setLoadingCharities] = useState(true);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadCharities();
  }, []);

  const loadCharities = async () => {
    try {
      const data = await fetchData("/charities");
      setCharities(data || []);
      if (data && data.length > 0) {
        form.setFieldValue("charity_id", data[0].id);
      }
    } catch (error) {
      console.error("Error loading charities:", error);
      message.error("Failed to load charities");
    } finally {
      setLoadingCharities(false);
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    const success = await register(values);
    setLoading(false);
    if (success) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <Card className="max-w-md w-full shadow-xl">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">⛳</div>
          <h2 className="text-3xl font-bold text-gray-900">Join the Community</h2>
          <p className="mt-2 text-gray-600">Start your golf charity journey</p>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
          <Form.Item
            name="full_name"
            label="Full Name"
            rules={[{ required: true, message: "Please enter your full name" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="John Doe" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Please enter a valid email" }
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="you@example.com" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: "Please enter your password" },
              { min: 6, message: "Password must be at least 6 characters" }
            ]}
            hasFeedback
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Minimum 6 characters"
              iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item
            name="confirm_password"
            label="Confirm Password"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Confirm your password" />
          </Form.Item>

          <Form.Item
            name="charity_id"
            label="Support Charity"
            rules={[{ required: true, message: "Please select a charity" }]}
          >
            <Select
              placeholder="Select a charity"
              loading={loadingCharities}
              suffixIcon={<HeartOutlined />}
            >
              {charities.map((charity) => (
                <Select.Option key={charity.id} value={charity.id}>
                  {charity.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="Charity Contribution">
            <Form.Item name="charity_percentage" noStyle initialValue={10}>
              <Slider min={10} max={100} step={5} marks={{ 10: "10%", 50: "50%", 100: "100%" }} />
            </Form.Item>
            <div className="text-xs text-gray-500 mt-1">Minimum 10% of your subscription goes to charity</div>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              Join Now
            </Button>
          </Form.Item>

          <div className="text-center">
            <span className="text-gray-600">Already have an account? </span>
            <Link to="/login" className="text-green-600 hover:text-green-700 font-semibold">
              Sign in
            </Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Register;