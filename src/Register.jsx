import React, { useEffect, useState } from 'react';
import { useAppKit } from '@reown/appkit/react';
import { useAccount, useDisconnect } from 'wagmi';
import { useNavigate, Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

const Register = () => {
  const { address, isConnecting } = useAccount();
  const { disconnect } = useDisconnect();
  const { open } = useAppKit();
  const openModal = () => open();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [errors, setErrors] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [referralId, setReferralId] = useState('');
  const navigate = useNavigate();

  // ✅ Get referral_id from localStorage
  useEffect(() => {
    const refFromStorage = localStorage.getItem('referral_id');
    if (refFromStorage) setReferralId(refFromStorage);
  }, []);

  const register = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const formData = new FormData();
      formData.append('user', address);
      formData.append('referral_id', referralId || '');

      const url = `${API_BASE_URL}/user/join.php`;
      const response = await axios.post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.error === 0) {
        toast.success(response.data.error_report);
        setTimeout(() => navigate('/'), 1000);
      } else {
        toast.error(response.data.error_report);
        setLoading(false);
      }
    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.data);
      } else {
        console.error('Error:', error.response?.data?.message || error.message);
        toast.error(error.response?.data?.message || 'Something went wrong');
      }
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100 p-3"
    >
      <ToastContainer />
      <div
        className="w-100"
        style={{
          maxWidth: '400px',
          backgroundColor: 'rgba(0,0,0,0.75)',
          padding: '30px',
          borderRadius: '15px',
          color: '#fff',
          boxShadow: '0 0 20px rgba(0,255,255,0.3)',
        }}
      >
        <h2 className="text-center mb-4 fw-bold">Wallet Register</h2>

        <form onSubmit={register}>
          {/* Wallet Address */}
          <div className="mb-3">
            <label htmlFor="wallet_address" className="form-label fw-bold">
              Wallet Address
            </label>
            <input
              type="text"
              className={`form-control ${errors.wallet_address ? 'is-invalid' : ''}`}
              id="wallet_address"
              value={address || ''}
              readOnly
              placeholder="Wallet Address"
              style={{ backgroundColor: '#1a1a1a', color: '#fff', border: '1px solid #555' }}
            />
            {errors.wallet_address && (
              <div className="invalid-feedback">{errors.wallet_address}</div>
            )}
          </div>

          {/* Referral ID */}
          <div className="mb-3">
            <label htmlFor="referral_id" className="form-label fw-bold">
              Referral ID
            </label>
            <input
              type="text"
              className={`form-control ${errors.referral_id ? 'is-invalid' : ''}`}
              id="referral_id"
              value={referralId}
              onChange={(e) => setReferralId(e.target.value)}
              placeholder="Enter Referral ID"
              style={{ backgroundColor: '#1a1a1a', color: '#fff', border: '1px solid #555' }}
            />
            {errors.referral_id && (
              <div className="invalid-feedback">{errors.referral_id}</div>
            )}
          </div>

          {/* Wallet Buttons */}
          <div className="d-grid gap-2">
            {address ? (
              <>
                <button
                  type="submit"
                  className="btn btn-success btn-block fw-bold"
                  disabled={isLoading}
                >
                  {isLoading ? 'Please Wait...' : 'REGISTER'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-block fw-bold"
                  onClick={disconnect}
                >
                  DISCONNECT
                </button>
              </>
            ) : isConnecting ? (
              <button type="button" className="btn btn-info btn-block fw-bold" disabled>
                Loading...
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-warning btn-block fw-bold"
                onClick={openModal}
              >
                Connect Wallet
              </button>
            )}
          </div>
        </form>

        <div className="text-center mt-3">
          <Link
            to="/"
            className="text-warning fw-bold"
            style={{ fontSize: '18px', textDecoration: 'underline' }}
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
