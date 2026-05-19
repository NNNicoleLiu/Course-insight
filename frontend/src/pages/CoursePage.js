import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import CourseList from '../components/CourseList';
import SearchBar from '../components/SearchBar';
import MyCourses from '../components/MyCourses';
import { message } from 'antd';
import axios from 'axios';
import '../App.css';
import styled from 'styled-components';

const CoursePage = ({ courses, setCourses, myCourses, setMyCourses }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState([]);

  const coursesPerPage = 7;

  let coursesNum = 0;
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      message.error('Token not found, login please');
      throw new Error('Token not found');
    }
    const fetchLength = async () => {
      try {
        const response = await axios.get(
          'http://localhost:5000/courses/getlength',
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.status === 200) {
          coursesNum = response.data.length;
        } else {
          throw new Error('Failed to fetch course length');
        }
      } catch (error) {
        console.error('Error fetching course length:', error);
      }
    };
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:5000/courses/get', {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            page: 1,
            per_page: coursesNum,
          },
        });
        if (response.status === 200) {
          setCourses(response.data.course_list);
        } else {
          throw new Error('Failed to fetch courses');
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    const fetchMyCourses = async () => {
      try {
        const response = await axios.get(
          'http://localhost:5000/courses/completed/get',
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.status === 200) {
          setMyCourses(response.data.courses);
        } else {
          throw new Error('Failed to fetch my courses');
        }
      } catch (error) {
        console.error('Error fetching my courses:', error);
      }
    };

    const fetchData = async () => {
      await fetchLength();
      await fetchCourses();
      await fetchMyCourses();
    };

    fetchData();
  }, []);

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalCourses = filteredCourses.length;

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div>
      <h1
        style={{
          fontFamily: 'monospace',
          lineHeight: '56px',
          margin: '30px 0',
          textAlign: 'center',
          fontSize: '36px',
        }}
      >
        Course Insight and Skills Alignment Platform
      </h1>
      <SearchBar
        searchQuery={searchTerm}
        handleSearchChange={handleSearchChange}
      />
      <div style={styles.container}>
        <div style={styles.myCourses}>
          <MyCourses myCourses={myCourses} setMyCourses={setMyCourses} />
        </div>
        <AllCoursesSection>
          <CourseList
            myCourses={myCourses}
            courses={filteredCourses}
            currentPage={currentPage}
            coursesPerPage={coursesPerPage}
            paginate={paginate}
            totalCourses={totalCourses}
            setMyCourses={setMyCourses}
          />
        </AllCoursesSection>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: '20px',
    height: '70vh',
    width: '100%',
  },
  myCourses: {
    width: '400px',
    margin: '30px 10px',
    height: '92%',
  },
  '@media screen (max-width: 900px)': {
    myCourses: {
      width: '100%',
      margin: '20px',
    },
  },
};

const AllCoursesSection = styled.div`
  width: 45%;
  height: 92%;
  padding: 30px 10px;

  @media (max-width: 1420px) {
    width: 80%;
    height: 60vh;
  }
`;

export default CoursePage;
