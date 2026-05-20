import React, { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { toast } from 'react-hot-toast';

const Loading = () => {

    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const sessionId = searchParams.get('session_id')
    const { token, axios, fetchUser } = useAppContext()

    useEffect(() => {
      if (!sessionId) return

      const confirmPurchase = async () => {
        try {
          const { data } = await axios.post(
            '/api/credit/verify',
            { sessionId },
            { headers: { Authorization: `Bearer ${token}` } }
          )

          if (data.success) {
            await fetchUser()
            if (data.creditsAdded > 0) {
              toast.success(`${data.creditsAdded} credits added to your account`)
            }
            navigate('/')
            return
          }

          toast.error(data.message || 'Could not verify payment')
        } catch (error) {
          toast.error(error.message || 'Could not verify payment')
        }

        navigate('/')
      }

      confirmPurchase()
    }, [sessionId, token, axios, fetchUser, navigate])

    useEffect(() => {
      if (sessionId) return

      const timeout = setTimeout(() => {
        navigate('/')
      }, 8000)
      return () => clearTimeout(timeout)
    }, [sessionId, navigate])

  return (
    <div className='bg-linear-to-b from-[#141420] via-[#0f0f14] to-[#080810] flex items-center justify-center h-screen w-screen text-white text-2xl'>
    <div className='w-10 h-10 rounded-full border-3 border-white border-t-transparent animate-spin'></div>
    </div>
  )
}

export default Loading
