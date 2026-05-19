import React from 'react';
import { Typography } from 'antd';

const { Title, Paragraph } = Typography;

const MailDetailPage = ({ mail }) => {
  const formattedTitle = mail.title.replace(/_/g, ' ');

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3}>{formattedTitle}</Title>
      <Paragraph>
        <strong>From:</strong> {mail.sender}
      </Paragraph>
      {mail.receiver && (
        <Paragraph>
          <strong>To:</strong> {mail.receiver}
        </Paragraph>
      )}
      <Paragraph>
        <strong>Message:</strong>
      </Paragraph>
      <div dangerouslySetInnerHTML={{ __html: mail.message }} />
    </div>
  );
};

export default MailDetailPage;
