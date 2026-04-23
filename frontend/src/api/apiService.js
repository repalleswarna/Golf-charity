import Instance from "./instance";

// Generic GET request
export const fetchData = async (endpoint, params = {}) => {
  try {
    const response = await Instance.get(endpoint, { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching data from", endpoint, error);
    throw error;
  }
};

// Generic POST request
export const postData = async (endpoint, data = {}) => {
  try {
    const response = await Instance.post(endpoint, data);
    return response.data;
  } catch (error) {
    console.error("Error posting data to", endpoint, error);
    throw error;
  }
};

// Generic PUT request
export const putData = async (endpoint, data = {}) => {
  try {
    const response = await Instance.put(endpoint, data);
    return response.data;
  } catch (error) {
    console.error("Error updating data at", endpoint, error);
    throw error;
  }
};

// Generic DELETE request
export const deleteData = async (endpoint) => {
  try {
    const response = await Instance.delete(endpoint);
    return response.data;
  } catch (error) {
    console.error("Error deleting data at", endpoint, error);
    throw error;
  }
};

export default { fetchData, postData, putData, deleteData };