import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Form, Input, Button, Card, message, Result } from "antd";
import { MailOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { postData } from "../api/apiService";

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const response = await postData("/profile/forgot-password", { email: values.email });
      if (response.success) {
        setSubmitted(true);
        message.success(response.message);
      }
    } catch (error) {
      message.error(error.response?.data?.error || "Failed to send reset email");
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
        <Result
          status="success"
          title="Check Your Email"
          subTitle="We've sent password reset instructions to your email address. Please check your inbox."
          extra={[
            <Link to="/login" key="login">
              <Button type="primary">Back to Login</Button>
            </Link>
          ]}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <Card className="max-w-md w-full shadow-xl">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">⛳</div>
          <h2 className="text-2xl font-bold">Forgot Password?</h2>
          <p className="text-gray-500 mt-2">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Please enter a valid email" }
            ]}
          >
            <Input prefix={<MailOutlined />} size="large" placeholder="your@email.com" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              Send Reset Link
            </Button>
          </Form.Item>

          <div className="text-center">
            <Link to="/login" className="text-green-600 hover:text-green-700">
              <ArrowLeftOutlined /> Back to Login
            </Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default ForgotPassword;