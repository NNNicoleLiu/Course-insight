import React, { useState, useEffect } from 'react';
import {
  List,
  message,
  Spin,
  Typography,
  Tabs,
  Pagination,
  Modal,
  Button,
} from 'antd';
import axios from 'axios';
import { MailOutlined } from '@ant-design/icons';
import styled from 'styled-components';

const { Title } = Typography;
const { TabPane } = Tabs;

const MailPage = () => {
  const [receivedMails, setReceivedMails] = useState([]);
  const [sentMails, setSentMails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPageReceived, setCurrentPageReceived] = useState(1);
  const [currentPageSent, setCurrentPageSent] = useState(1);
  const [selectedMail, setSelectedMail] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const mailsPerPage = 5;

  useEffect(() => {
    const fetchMails = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          message.error('Token not found, login please');
          throw new Error('Token not found');
        }
        const response = await axios.get(
          'http://localhost:5000/mailbox/check',
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.status === 200) {
          setReceivedMails(response.data.receive);
          setSentMails(response.data.send);
          setLoading(false);
        } else {
          throw new Error('Failed to fetch mails');
          setLoading(false);
        }
      } catch (error) {
        message.error('Failed to fetch mails');
        setLoading(false);
      }
    };

    fetchMails();
  }, []);

  const handlePageChangeReceived = (page) => {
    setCurrentPageReceived(page);
  };

  const handlePageChangeSent = (page) => {
    setCurrentPageSent(page);
  };

  const indexOfLastReceived = currentPageReceived * mailsPerPage;
  const indexOfFirstReceived = indexOfLastReceived - mailsPerPage;
  const currentReceivedMails = receivedMails.slice(
    indexOfFirstReceived,
    indexOfLastReceived
  );

  const indexOfLastSent = currentPageSent * mailsPerPage;
  const indexOfFirstSent = indexOfLastSent - mailsPerPage;
  const currentSentMails = sentMails.slice(indexOfFirstSent, indexOfLastSent);

  const showMailDetail = (mail) => {
    setSelectedMail(mail);
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setSelectedMail(null);
  };

  if (loading) {
    return (
      <Spin
        tip='Loading...'
        style={{ display: 'flex', justifyContent: 'center', marginTop: '20%' }}
      />
    );
  }

  return (
    <div style={{ padding: '30px' }}>
      <Title level={3}>Mailbox</Title>
      <Tabs defaultActiveKey='1'>
        <TabPane tab='Received Mails' key='1'>
          <List
            itemLayout='vertical'
            dataSource={currentReceivedMails}
            renderItem={(mail) => (
              <List.Item
                key={mail.title}
                onClick={() => showMailDetail(mail)}
                style={{ cursor: 'pointer' }}
              >
                <List.Item.Meta
                  title={mail.title.replace(/\s+/g, '_')}
                  description={`From: ${mail.sender}`}
                />
              </List.Item>
            )}
          />
          <StyledPagination
            current={currentPageReceived}
            total={receivedMails.length}
            pageSize={mailsPerPage}
            onChange={handlePageChangeReceived}
            style={{ marginTop: '20px', textAlign: 'center' }}
          />
        </TabPane>
        <TabPane tab='Sent Mails' key='2'>
          <List
            itemLayout='vertical'
            dataSource={currentSentMails}
            renderItem={(mail) => (
              <List.Item
                key={mail.title}
                onClick={() => showMailDetail(mail)}
                style={{ cursor: 'pointer' }}
              >
                <List.Item.Meta
                  title={mail.title.replace(/\s+/g, '_')}
                  description={`To: ${mail.receiver}`}
                />
              </List.Item>
            )}
          />
          <StyledPagination
            current={currentPageSent}
            total={sentMails.length}
            pageSize={mailsPerPage}
            onChange={handlePageChangeSent}
            style={{ marginTop: '20px', textAlign: 'center' }}
          />
        </TabPane>
      </Tabs>
      <Modal
        title={selectedMail ? selectedMail.title.replace(/\s+/g, '_') : ''}
        visible={isModalVisible}
        onCancel={handleCloseModal}
        footer={[
          <Button key='close' onClick={handleCloseModal}>
            Close
          </Button>,
        ]}
      >
        {selectedMail && (
          <div>
            <p>
              <strong>From:</strong> {selectedMail.sender}
            </p>
            <div dangerouslySetInnerHTML={{ __html: selectedMail.message }} />
          </div>
        )}
      </Modal>
    </div>
  );
};

const StyledPagination = styled(Pagination)`
    .ant-pagination-item {
        border-radius: 50%; /* Circular buttons */
    }
    .ant-pagination-item-active {
        background-color: rgb(23, 116, 209);
    }
    .ant-pagination-item-active a {
        color: #fff; 
    }
  }
`;

export default MailPage;
