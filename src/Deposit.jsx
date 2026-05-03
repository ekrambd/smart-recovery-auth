import React,{useEffect,useState} from 'react';
import axios from 'axios';
import { useWriteContract } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { useAccount } from 'wagmi';
import { useDisconnect } from 'wagmi';
import { useNavigate, Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { polygon } from '@reown/appkit/networks';
const Deposit = () => {
    let token = localStorage.getItem('token');
    const navigate = useNavigate();
    const { address, isConnecting } = useAccount();
    const { disconnect } = useDisconnect();
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const amount = localStorage.getItem('amount') || '';
    const ref = localStorage.getItem('ref') || '';
    const user_id = localStorage.getItem('user_id') || '';
    let package_id = localStorage.getItem('pack') || '';
    let placement = localStorage.getItem('placement') || '';
    const [isLoading,setLoading] = useState(false);
    const { writeContractAsync } = useWriteContract();
    useEffect(() => {
        const fetchUserDetails = async () => {
         try {
           if (!token) {
             toast.error("Please log in first");
             navigate('/');
             return;
           }
     
           const url = `${API_BASE_URL}/user-details`;
     
           await axios.post(
             url,
             {},
             {
               headers: {
                 Accept: 'application/json',
                 Authorization: `Bearer ${token}`,
               },
             }
           );
           
         } catch (error) {
           toast.error("Please Logged In first");
           navigate('/');
         }
       };
     
       fetchUserDetails();
     }, [API_BASE_URL, navigate]);

    let deposit = async(e) => {
      e.preventDefault();
      setLoading(true);
      try
      {  

        let usdtAddress = "0x55d398326f99059ff775485246999027b3197955";
        const parseAmount = (amount * 10 ** 18).toString();
        const abi = [
            {
                constant: false,
                inputs: [
                    { name: "to", type: "address" },
                    { name: "value", type: "uint256" }
                ],
                name: "transfer",
                outputs: [{ name: "", type: "bool" }],
                payable: false,
                stateMutability: "nonpayable",
                type: "function"
            }
        ];


        const data = await writeContractAsync({
            chainId: bsc.id,
            address: usdtAddress, // JpLink Coin contract address
            functionName: 'transfer',
            abi: abi,
            args: [
                '0xD76a73043e9de72489aea803067df5FA20c99d1A', // Recipient address
                parseAmount, // Amount in wei
            ],
        });

        console.log(data);

        //return data;

         const postData = {
            wallet_address: address,
            amount: amount,
            user_id: user_id,
            package_id: package_id,
            placement: placement,
            transaction_hash: data,
         };

        const url = `${API_BASE_URL}/save-deposit`; 

        const response = await axios.post(url, postData, {
            headers: {
              'Authorization': `Bearer ${token}`, // Replace `token` with your actual token variable
              'Content-Type': 'application/json', // Optional, based on your API's requirements
            },
        });

        if(response.data.status == true)
        {
            toast.success(response.data.message);
            localStorage.removeItem('amount');
            localStorage.removeItem('user_id');
            localStorage.removeItem('pack');
            localStorage.removeItem('ref');
            localStorage.removeItem('token');
            localStorage.removeItem('placement');
            setLoading(false);
            disconnect();
            window.location.href =  `https://smartrecovery.vip/user/success.php?wallet=${address}&ref=${ref}`;
        }

      }catch(error){
        if (error.response && error.response.status === 422) {
            console.log(error.response);
        } else {
          // Handle other errors
          console.error('Error:', error);
          toast.error('Something went wrong!');
        }
      }
    } 
    return(
        <>
        <ToastContainer/>
         <form onSubmit={deposit}>
           <div className="form-group">
            <label htmlFor="amount">Amount</label> 
            <input type="text" className="form-control" value={amount} id="amount" placeholder="Amount" readOnly required/>
           </div> 
           <div className="form-group">
             <button type="submit" className="btn btn-success btn-block font-weight-bold" disabled={isLoading}>
                {isLoading?"Please Wait...":"Deposit"}
            </button>
           </div>
         </form>
        </>
    );
};

export default Deposit;