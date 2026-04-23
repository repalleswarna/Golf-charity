import React, { useState, useEffect } from "react";
import { Card, Row, Col, Input, Tag, Spin, Empty, Button, Modal } from "antd";
import { SearchOutlined, HeartOutlined, GlobalOutlined } from "@ant-design/icons";
import { fetchData } from "../api/apiService";

const { Search } = Input;

const Charities = () => {
  const [charities, setCharities] = useState([]);
  const [filteredCharities, setFilteredCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [selectedCharity, setSelectedCharity] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadCharities();
  }, []);

  useEffect(() => {
    filterCharities();
  }, [searchText, charities]);

  const loadCharities = async () => {
    try {
      const data = await fetchData("/charities");
      setCharities(data || []);
      setFilteredCharities(data || []);
    } catch (error) {
      console.error("Error loading charities:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterCharities = () => {
    if (!searchText) {
      setFilteredCharities(charities);
    } else {
      const filtered = charities.filter(
        (c) =>
          c.name.toLowerCase().includes(searchText.toLowerCase()) ||
          c.description?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredCharities(filtered);
    }
  };

  const handleViewDetails = (charity) => {
    setSelectedCharity(charity);
    setModalVisible(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Charities We Support</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          When you join our platform, a minimum of 10% of your subscription goes to the charity of your choice.
          You can increase this percentage anytime!
        </p>
      </div>

      <div className="max-w-md mx-auto mb-8">
        <Search
          placeholder="Search charities by name or cause..."
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      <Row gutter={[24, 24]}>
        {filteredCharities.map((charity) => (
          <Col xs={24} md={12} lg={8} key={charity.id}>
            <Card
              hoverable
              cover={<img alt={charity.name} src={charity.image_url || "https://picsum.photos/400/300"} className="h-48 object-cover" />}
              actions={[
                <Button type="link" onClick={() => handleViewDetails(charity)}>Learn More</Button>,
                charity.website && <Button type="link" icon={<GlobalOutlined />} onClick={() => window.open(charity.website, "_blank")}>Visit Website</Button>
              ]}
            >
              <Card.Meta
                title={
                  <div className="flex items-center justify-between">
                    <span>{charity.name}</span>
                    {charity.is_featured && <Tag color="green">Featured</Tag>}
                  </div>
                }
                description={
                  <>
                    <p className="text-gray-600 mb-2">{charity.description?.substring(0, 100)}...</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-green-600 font-semibold">${charity.total_raised?.toLocaleString()} raised</span>
                      <HeartOutlined className="text-pink-500" />
                    </div>
                  </>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      {filteredCharities.length === 0 && (
        <Empty description="No charities found matching your search" className="mt-12" />
      )}

      <Modal
        title={selectedCharity?.name}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setModalVisible(false)}>Close</Button>,
          selectedCharity?.website && (
            <Button key="visit" type="primary" onClick={() => window.open(selectedCharity.website, "_blank")}>
              Visit Website
            </Button>
          )
        ]}
        width={600}
      >
        {selectedCharity && (
          <div>
            <img src={selectedCharity.image_url} alt={selectedCharity.name} className="w-full h-64 object-cover rounded-lg mb-4" />
            <p className="text-gray-700 mb-4">{selectedCharity.description}</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Total Raised</div>
                <div className="text-xl font-bold text-green-600">${selectedCharity.total_raised?.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Status</div>
                <div>{selectedCharity.is_featured ? <Tag color="green">Featured Charity</Tag> : <Tag>Partner Charity</Tag>}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Charities;