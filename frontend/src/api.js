import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const registerUser = async (user) => {
  const response = await axios.post(`${BACKEND_URL}/auth/register`, user);
  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await axios.post(`${BACKEND_URL}/auth/login`, {
    mail: email,
    password,
  });
  if (response.data) {
    localStorage.setItem('email', email);
  }
  return response.data;
};

export const sendVerificationCode = async (email) => {
  const response = await axios.post(`${BACKEND_URL}/auth/resetpassword`, {
    mail: email,
  });
  return response.data;
};

export const verifyCode = async (data) => {
  const response = await axios.post(`${BACKEND_URL}/auth/captchaconfirm`, data);
  return response.data;
};

export const resetPassword = async (data) => {
  const response = await axios.put(`${BACKEND_URL}/auth/resetconfirm`, data);
  return response.data;
};

export const getJobList = async (page, perPage) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.get(
    `${BACKEND_URL}/jobs/get?page=${page}&per_page=${perPage}`,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const getJobDetail = async (jobId, page = 1, perPage = 10000) => {
  const jobListResponse = await getJobList(page, perPage);
  const temp = jobId.split('/');
  jobId = temp[temp.length - 1];
  const job = jobListResponse.job_list.find((job) => job.job_id === jobId);
  if (!job) {
    throw new Error('Job not found');
  }
  return job;
};

export const addJob = async (jobData) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.post(`${BACKEND_URL}/jobs/add`, jobData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const editJob = async (jobId, jobData) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.put(
    `${BACKEND_URL}/jobs/edit`,
    { job_id: jobId, job: jobData },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

export const deleteJob = async (jobId) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.delete(`${BACKEND_URL}/jobs/delete`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: { job_id: jobId },
  });
  return response.data;
};

export const saveJob = async (jobId) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.post(
    `${BACKEND_URL}/jobs/save`,
    { job_id: jobId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

export const getSavedJobs = async () => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.get(`${BACKEND_URL}/jobs/save/get`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const unSaveJob = async (jobId) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.delete(`${BACKEND_URL}/jobs/save/delete`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: { job_id: jobId },
  });
  return response.data;
};

export const searchJobs = async (keyword) => {
  const token = getAuthToken();
  const response = await axios.get(`${BACKEND_URL}/jobs/search`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      keyword,
    },
  });
  return response.data;
};

export const getJobRecommendations = async () => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No access token found in localStorage');
  }

  const response = await axios.get(`${BACKEND_URL}/jobs/recommend`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
