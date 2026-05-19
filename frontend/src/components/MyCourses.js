import React, { useState } from 'react';
import {
  Pagination,
  Button,
  List,
  Typography,
  Row,
  Col,
  Modal,
  Checkbox,
  message,
} from 'antd';
import { Link } from 'react-router-dom';
import { CloseOutlined } from '@ant-design/icons';
import UploadTranscripts from './UploadTranscripts';
import CourseWordCloud from './CourseWordCloud';
import axios from 'axios';
import styled from 'styled-components';

const { Title } = Typography;
const { confirm } = Modal;

const MyCourses = ({ myCourses, setMyCourses }) => {
  const userRole = localStorage.getItem('role');
  const initialSelectedCourses = myCourses.map((course) => course.cid);
  const [currentPage, setCurrentPage] = useState(1);
  const [uploadVisible, setUploadVisible] = useState(false);
  const [wordCloudVisible, setWordCloudVisible] = useState(false);
  const [combinedKeywords, setCombinedKeywords] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState(
    initialSelectedCourses
  );

  const coursesPerPage = 5;

  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const currentCourses = myCourses.slice(indexOfFirstCourse, indexOfLastCourse);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const showUploadModal = () => {
    setUploadVisible(true);
  };

  const hideUploadModal = (refresh = false) => {
    setUploadVisible(false);
  };

  const handleSkillsSummary = async () => {
    const courseIds = selectedCourses.map(
      (courseId) => myCourses.find((course) => course.cid === courseId).cid
    );
    if (courseIds.length === 0) {
      message.info('Please select your courses first.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      message.error('Token not found, login please');
      throw new Error('Token not found');
    }

    try {
      const response = await axios.post(
        'http://localhost:5000/courses/summary',
        { course_id: courseIds },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        const uniqueSkills = Array.from(new Set(response.data.skill_summary));
        setCombinedKeywords(uniqueSkills);
        setWordCloudVisible(true);
      } else {
        message.error('Failed to get skills summary');
      }
    } catch (error) {
      message.error('Failed to get skills summary');
    }
  };

  const toggleCourseSelection = (courseId) => {
    if (selectedCourses.includes(courseId)) {
      const updatedSelection = selectedCourses.filter(
        (selectedCourseId) => selectedCourseId !== courseId
      );
      setSelectedCourses(updatedSelection);
    } else {
      setSelectedCourses([...selectedCourses, courseId]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedCourses.length === myCourses.length) {
      setSelectedCourses([]);
    } else {
      setSelectedCourses(initialSelectedCourses);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    confirm({
      title: 'Are you sure to remove this course?',
      okText: 'Yes',
      onOk: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
          message.error('Token not found, login please');
          throw new Error('Token not found');
        }

        try {
          const response = await axios.delete(
            'http://localhost:5000/courses/delete',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              params: { cid: courseId },
            }
          );

          if (response.status === 200) {
            setMyCourses(myCourses.filter((course) => course.cid !== courseId));
            setSelectedCourses(
              selectedCourses.filter(
                (selectedCourseId) => selectedCourseId !== courseId
              )
            );
            message.success('Course deleted successfully');
          } else {
            message.error('Failed to delete course');
          }
        } catch (error) {
          message.error('Failed to delete course');
        }
      },
      onCancel() {
        message.info('Course deletion cancelled');
      },
    });
  };

  const courseStyle = {
    border: '1px solid #C5C5C5',
    borderRadius: '20px',
    boxShadow: '-6px 6px 17px 0px #00000040',
    height: '95%',
  };

  const titleStyle = {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: '12px 25px',
    alignItems: 'center',
    borderRadius: '20px 20px 0 0',
    backgroundColor: 'rgb(47, 125, 50)',
    color: 'white',
  };

  const buttonContainerStyle = {
    display: 'flex',
    justifyContent: 'space-evenly',
    marginTop: '10px',
    marginBottom: '20px',
  };

  return (
    <>
      <div style={courseStyle}>
        <div style={titleStyle}>
          <h3>My Courses:</h3>
          {userRole === 'student' && (
            <UploadButton onClick={showUploadModal}>Upload</UploadButton>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '90%',
            overflowY: 'scroll',
          }}
        >
          <StyledList
            itemLayout='vertical'
            dataSource={currentCourses}
            renderItem={(course) => (
              <List.Item
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid #A8A8A8',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'flex-start',
                  }}
                >
                  <Checkbox
                    onChange={() => toggleCourseSelection(course.cid)}
                    checked={selectedCourses.includes(course.cid)}
                    style={{ marginRight: '10px' }}
                  />
                  <span>{course.title}</span>
                </div>
                <Button
                  type='primary'
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => handleDeleteCourse(course.cid)}
                  style={{
                    padding: '8px 8px',
                    fontSize: '10px',
                    height: '10px',
                    width: '10px',
                  }}
                />
              </List.Item>
            )}
          />
          <div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-start',
                alignItems: 'center',
              }}
            >
              <Button onClick={toggleSelectAll} style={{ marginLeft: '10px' }}>
                {selectedCourses.length === myCourses.length
                  ? 'Unselect All'
                  : 'Select All'}
              </Button>
              <Pagination
                size='small'
                current={currentPage}
                total={myCourses.length}
                pageSize={coursesPerPage}
                onChange={handlePageChange}
                showSizeChanger={false}
                style={{ textAlign: 'center', marginLeft: '30px' }}
              />
            </div>
            <div style={buttonContainerStyle}>
              <UploadButton
                style={{ padding: '8px 10px' }}
                onClick={handleSkillsSummary}
              >
                Skills Summary
              </UploadButton>
              {userRole === 'student' && (
                <Link to='/projects'>
                  <UploadButton style={{ padding: '8px 10px' }}>
                    Match project
                  </UploadButton>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      <UploadTranscripts visible={uploadVisible} onClose={hideUploadModal} />
      <Modal
        title='Skills Summary'
        visible={wordCloudVisible}
        onCancel={() => setWordCloudVisible(false)}
        footer={[
          <Button
            type='primary'
            key='close'
            onClick={() => setWordCloudVisible(false)}
          >
            Close
          </Button>,
        ]}
      >
        <div>
          <p>Combined Keywords: {combinedKeywords.join(', ')}</p>
          <CourseWordCloud keywords={combinedKeywords} />
        </div>
      </Modal>
    </>
  );
};

const StyledList = styled(List)`
  padding: 4px 10px;
`;

const UploadButton = styled.button`
  background-color: #ffd700;
  border: none;
  border-radius: 5px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 14px;
  color: black;
  margin-left: 10px;
  font-weight: bold;

  &:hover {
    background-color: #ffb700;
    color: white;
  }
`;

export default MyCourses;
