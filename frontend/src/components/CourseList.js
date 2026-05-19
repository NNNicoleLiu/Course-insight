import React from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  List,
  Typography,
  Row,
  Col,
  Pagination,
  message,
  Tooltip,
} from 'antd';
import axios from 'axios';
import SaveStar from '../assets/SaveStar.png';
import UnsaveStar from '../assets/UnsaveStar.png';
import styled from 'styled-components';

const { Title, Paragraph } = Typography;

const StyledListItem = styled(List.Item)`
  padding: 0 !important;
  border-bottom: 1px solid #a8a8a8 !important;

  &:hover {
    background-color: #1876d1;
    border: 1px solid #ccc;
  }
  &:hover a,
  &:hover h5 {
    color: white;
  }
`;

const CourseList = ({
  myCourses,
  courses,
  currentPage,
  coursesPerPage,
  paginate,
  totalCourses,
  setMyCourses,
}) => {
  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const currentCourses = courses.slice(indexOfFirstCourse, indexOfLastCourse);

  const handleAddToList = async (course) => {
    if (!myCourses.find((c) => c.cid === course.cid)) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          message.error('Token not found, login please');
          throw new Error('Token not found');
        }
        const response = await axios.post(
          'http://localhost:5000/courses/completed/confirm',
          {
            course_id: [course.cid],
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200) {
          setMyCourses([...myCourses, course]);
          message.success('Course added successfully');
        } else {
          message.error('Failed to add course');
        }
      } catch (error) {
        console.error('Error adding course to database:', error);
        message.error('Failed to add course');
      }
    } else {
      message.warning('Course is already in your list');
    }
  };
  const titleStyle = {
    padding: '10px',
    borderRadius: '20px 20px 0 0',
  };
  return (
    <div>
      <div style={titleStyle}>
        <h3 style={{ fontSize: '20px' }}>All Courses:</h3>
      </div>
      <List
        itemLayout='vertical'
        dataSource={currentCourses}
        renderItem={(course) => (
          <Tooltip title='Click to check course details' placement='top'>
            <StyledListItem key={course.cid}>
              <Row align='middle' style={{ padding: 0 }}>
                <Col span={20}>
                  <Link
                    to={{
                      pathname: `/course/${course.cid}`,
                      state: { courses, myCourses, setMyCourses },
                    }}
                  >
                    <p
                      style={{
                        padding: '10px',
                        margin: 0,
                        color: 'black',
                        fontSize: '18px',
                      }}
                    >
                      {course.title}
                    </p>
                  </Link>
                </Col>
                <Col span={2} style={{ textAlign: 'right' }}>
                  <Button
                    type='text'
                    icon={
                      myCourses.find((c) => c.cid === course.cid) ? (
                        <img
                          src={SaveStar}
                          alt='Saved'
                          style={{ width: '25px', height: '25px' }}
                        />
                      ) : (
                        <img
                          src={UnsaveStar}
                          alt='Unsaved'
                          style={{ width: '25px', height: '25px' }}
                        />
                      )
                    }
                    style={{
                      marginLeft: '10px',
                      backgroundColor: 'transparent',
                      border: 'none',
                    }}
                    onClick={() => handleAddToList(course)}
                  />
                </Col>
              </Row>
            </StyledListItem>
          </Tooltip>
        )}
      />
      {currentCourses.length > 0 && (
        <StyledPagination
          current={currentPage}
          total={totalCourses}
          pageSize={coursesPerPage}
          onChange={paginate}
          showSizeChanger={false}
          style={{ marginTop: '20px', textAlign: 'center' }}
        />
      )}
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

export default CourseList;
