import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Form, Input, Button, Card, message, Result } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { postData } from "../api/apiService";

const ResetPassword = () => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const token = new URLSearchParams(location.search).get("token");

  const handleSubmit = async (values) => {
    if (values.new_password !== values.confirm_password) {
      message.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const response = await postData("/profile/reset-password", {
        token: token,
        new_password: values.new_password
      });
      if (response.success) {
        setSubmitted(true);
        message.success("Password reset successful!");
        setTimeout(() => navigate("/login"), 3000);
      }
    } catch (error) {
      message.error(error.response?.data?.error || "Failed to reset password");
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
        <Result
          status="success"
          title="Password Reset Successful!"
          subTitle="Your password has been changed. You will be redirected to login page."
          extra={[
            <Button type="primary" onClick={() => navigate("/login")} key="login">
              Go to Login
            </Button>
          ]}
        />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
        <Result
          status="error"
          title="Invalid Reset Link"
          subTitle="The password reset link is invalid or has expired."
          extra={[
            <Link to="/forgot-password" key="forgot">
              <Button type="primary">Request New Link</Button>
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
          <h2 className="text-2xl font-bold">Reset Password</h2>
          <p className="text-gray-500 mt-2">Enter your new password below.</p>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="new_password"
            label="New Password"
            rules={[
              { required: true, message: "Please enter new password" },
              { min: 6, message: "Password must be at least 6 characters" }
            ]}
          >
            <Input.Password prefix={<LockOutlined />} size="large" placeholder="New password" />
          </Form.Item>

          <Form.Item
            name="confirm_password"
            label="Confirm Password"
            rules={[
              { required: true, message: "Please confirm your password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("new_password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} size="large" placeholder="Confirm password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              Reset Password
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ResetPassword;