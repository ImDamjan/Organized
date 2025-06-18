import axios from 'axios';

const BASE_URL = 'http://192.168.1.6:5143/api/employees'; 

export const getAll = async () => {
  try {
    const response = await axios.get(BASE_URL);
    return response.data;
  } catch (error) {
    console.error('GET all error:', error);
    throw error;
  }
};

export const getById = async (id) => {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`GET by ID error (id=${id}):`, error);
    throw error;
  }
};

export const create = async (data) => {
  try {
    const response = await axios.post(BASE_URL, data);
    return response.data;
  } catch (error) {
    console.error('POST error:', error);
    throw error;
  }
};

export const update = async (id, data) => {
  try {
    const response = await axios.put(`${BASE_URL}/${id}`, data);
    return response.data;
  } catch (error) {
    console.error(`PUT error (id=${id}):`, error);
    throw error;
  }
};

export const remove = async (id) => {
  try {
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`DELETE error (id=${id}):`, error);
    throw error;
  }
};
