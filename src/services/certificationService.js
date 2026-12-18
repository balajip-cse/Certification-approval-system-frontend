import api from "./api";

export const submitCertification = async (payload) => {
  const { data } = await api.post("/certifications", payload);
  return data;
};

export const getMyCertifications = async () => {
  const { data } = await api.get("/certifications/my");
  return data;
};

export const getAllCertifications = async (params = {}) => {
  const { data } = await api.get("/certifications", { params });
  return data;
};

export const getCertificationById = async (id) => {
  const { data } = await api.get(`/certifications/${id}`);
  return data;
};

export const submitVerificationDecision = async (id, payload) => {
  const { data } = await api.patch(`/certifications/${id}/decision`, payload);
  return data;
};
