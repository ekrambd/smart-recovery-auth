import React, { useEffect, useState } from 'react';
import { useAppKit } from '@reown/appkit/react';
import { useAccount, useDisconnect } from 'wagmi';
import { useNavigate, Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

const Login = () => {
  const { address, isConnecting } = useAccount();
  const { disconnect } = useDisconnect();
  const { open } = useAppKit();
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [isLoading, setLoading] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const openModal = () => open();

  const urlParams = new URLSearchParams(window.location.search);
  let referral_id = urlParams.get('referral_id');

  useEffect(() => {
    if (referral_id) {
      localStorage.setItem('referral_id', referral_id);
    }
  }, []);

  const login = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const formData = new FormData();
      formData.append('user', address);

      const url = `${API_BASE_URL}/user/login_check.php`;
      const response = await axios.post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.error === 0) {
        localStorage.removeItem('referral_id');
        disconnect();
        toast.success(response.data.error_report);
        setLoading(false);

        setTimeout(() => {
          window.location.href = `https://smartrecovery.vip/user/success.php?wallet=${address}`;
        }, 1000);
      } else {
        toast.error(response.data.error_report);
        setLoading(false);
      }
    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.data || {});
        toast.error('Login failed');
      } else {
        toast.error(error.response?.data?.message || 'Something went wrong');
        console.error(error);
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
        <h2 className="text-center mb-4 fw-bold">Wallet Login</h2>

        <form onSubmit={login}>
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

          <div className="d-grid gap-2">
            {address ? (
              <>
                <button
                  type="submit"
                  className="btn btn-success btn-block my-2 fw-bold"
                  disabled={isLoading}
                >
                  {isLoading ? 'Please Wait...' : 'LOGIN'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger fw-bold btn-block"
                  onClick={disconnect}
                >
                  DISCONNECT
                </button>
              </>
            ) : isConnecting ? (
              <button
                type="button"
                className="btn btn-info btn-block fw-bold"
                disabled
              >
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
            to="/register"
            className="text-warning fw-bold"
            style={{ fontSize: '18px', textDecoration: 'underline' }}
          >
            REGISTER
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
