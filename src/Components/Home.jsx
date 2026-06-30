import React, { useEffect, useState } from 'react'
import { server } from '../index'
import axios from 'axios';
import { Link, Navigate } from 'react-router-dom';
import { checkAuthentication } from '../Authentication/CheckAuth.js';
import Logout from './Logout';
import { toast } from 'react-toastify';


function Home() {
  const [user, setuser] = useState([]);
  const [page, setpage] = useState(1); // Changed to 1-based indexing
  const [search, setSearch] = useState("");

  const btns = new Array(2).fill(1);

  const changepage = (index) => { // Parameter renamed for clarity
    setpage(index + 1); // Pass 1-based page number
  }

  useEffect(() => {
    const fetchusers = async () => {
      try {
        const { data } = await axios.get(
          `${server}/users?page=${page}&search=${search}&token=${API_TOKEN}`
        )
        setuser(data.data);
        localStorage.setItem("cachedUsers", JSON.stringify(data.data));
      } catch (error) {
        // Improved error message for better user feedback
        toast.error(error.response?.data?.message || 'Failed to fetch users.');
      }
    }

    fetchusers();
  }, [page]);

  if (!checkAuthentication()) return <Navigate to={"/login"} />

  return (
    <div className='flex flex-col justify-center items-center mt-16'>
      <input
        className='mb-6 px-4 py-2 rounded bg-gray-800 text-white'
        placeholder='Search users'
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className=' bg-gray-900 text-white  grid grid-cols-3 gap-8 max-[950px]:grid-cols-2 max-[637px]:grid-cols-1 max-[420px]:gap-5'>
        {
          user.map((i) => {
            return (
              <Link to={`/user/${i.id}`} className='h-72 w-72 bg-gray-800 rounded-xl shadow-lg flex flex-col  justify-center items-center font-poppin cursor-pointer border-[1px] border-gray-700 hover:border-[2px] hover:border-teal-500 transition-all   duration-200 hover:bg-gray-900' id={i.id}>
                <img src={i.avatar} className='h-40 rounded-full' />
                <h className='mt-5 text-lg text-teal-500'>{i.first_name}</h>
                {/* Fixed XSS vulnerability: Displaying email as plain text */}
                <div className='text-sm text-gray-400'>{i.email}</div>
              </Link>
            )
          })
        }
      </div>
      <div className='mt-12 pb-12 flex gap-4'>
        {
          btns.map((item, index) => {
            return (
              <button className='text-white rounded-lg  h-10 w-10 bg-teal-600' key={index} onClick={() => changepage(index)}>
                {index + 1}
              </button>
            )
          })
        }
      </div>
      <Logout />
    </div>
  )
}

export default Home
