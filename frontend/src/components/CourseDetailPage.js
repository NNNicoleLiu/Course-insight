import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Button, Descriptions, message } from 'antd';
import CourseWordCloud from './CourseWordCloud';
import axios from 'axios';
import styled from 'styled-components';

const { Item } = Descriptions;

const CourseDetailPage = ({ courses, myCourses, setMyCourses }) => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  if (!courses) {
    message.error('No courses data');
    throw new Error('No courses data');
  }
  const course = courses.find((course) => course.cid === courseId);
  if (!myCourses) {
    message.error('No my courses data');
    throw new Error('No my courses data');
  }
  const handleAddToList = async () => {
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
            course_id: [course.cid], // pass in an array of course IDs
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

  if (!course) {
    return (
      <div>
        <Link to='/courses'>
          <Button type='primary' style={{ marginTop: '20px' }}>
            Back to Course Page
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          position: 'sticky',
          top: 0,
          margin: '24px',
        }}
      >
        <BackButton
          onClick={() => {
            navigate('/courses');
          }}
        >
          Back
        </BackButton>
      </div>
      <div style={{ padding: '30px' }}>
        <h1 style={{ margin: '20px' }}>
          {course.title}
          <SaveButton
            onClick={handleAddToList}
            style={{ float: 'right', marginLeft: '10px' }}
          >
            Add to My List
          </SaveButton>
        </h1>

        <Descriptions bordered style={{ padding: '20px' }}>
          <Item label='Introduction' span={3} style={{ fontSize: '18px' }}>
            {course.summary}
          </Item>
          <Item label='Skills' style={{ fontSize: '18px' }}>
            {course.keywords}
          </Item>
          <Item label='Time' style={{ fontSize: '18px' }}>
            {course.time}
          </Item>
        </Descriptions>

        <CourseWordCloud keywords={course.skill_summary} />
      </div>
    </div>
  );
};

const BackButton = styled.button`
  background-color: rgb(23, 116, 209);
  color: white;
  font-size: 16px;
  border: none;
  border-radius: 10px;
  height: 40px;
  width: 100px;
  font-weight: bold;
  cursor: pointer;
`;

const SaveButton = styled.button`
  background-color: #ffcc01;
  color: black;
  font-size: 18px;
  border: none;
  border-radius: 5px;
  height: 40px;
  font-weight: bold;
  margin: 10px auto;
  padding: 0 10px;
  cursor: pointer;
`;

export default CourseDetailPage;
