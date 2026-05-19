import React, { useState } from 'react';
import { Upload, Modal, Button, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import axios from 'axios';

const UploadTranscripts = ({ visible, onClose }) => {
  const [file, setFile] = useState(null);

  const handleUpload = async () => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');
    if (!token) {
      message.error('Token not found, login please');
      throw new Error('Token not found');
    }
    try {
      const response = await axios.post(
        'http://localhost:5000/courses/upload',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.status === 200) {
        message.success(response.data.message);
        onClose(true);
      } else {
        message.error('Upload failed');
      }
    } catch (error) {
      message.error('Upload failed');
    }
  };

  const props = {
    onRemove: () => {
      setFile(null);
    },
    beforeUpload: (file) => {
      const isWordOrPdf = file.type === 'application/pdf';
      if (!isWordOrPdf) {
        message.error('You can only upload PDF files!');
        return Upload.LIST_IGNORE;
      }
      setFile(file);
      return false;
    },
    fileList: file ? [file] : [],
  };

  return (
    <Modal
      visible={visible}
      title='Upload Transcripts'
      onCancel={() => onClose(false)}
      footer={[
        <Button key='back' onClick={() => onClose(false)}>
          Cancel
        </Button>,
        <Button
          key='submit'
          type='primary'
          onClick={handleUpload}
          disabled={!file}
        >
          Upload
        </Button>,
      ]}
    >
      <Upload {...props}>
        <Button icon={<UploadOutlined />}>Select File</Button>
      </Upload>
    </Modal>
  );
};

export default UploadTranscripts;
