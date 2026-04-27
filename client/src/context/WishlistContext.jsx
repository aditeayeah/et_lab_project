import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext.jsx';
import axiosInstance from '../api/axios.js';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, token } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  // Sync wishlist from user object
  useEffect(() => {
    if (user?.wishlist) {
      setWishlist(user.wishlist.map((id) => (typeof id === 'string' ? id : id._id || id)));
    } else {
      setWishlist([]);
    }
  }, [user]);

  const isWishlisted = useCallback(
    (listingId) => wishlist.includes(listingId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (listingId) => {
      if (!token) {
        toast.error('Please log in to save listings');
        return;
      }
      // Optimistic update
      setWishlist((prev) =>
        prev.includes(listingId)
          ? prev.filter((id) => id !== listingId)
          : [...prev, listingId]
      );
      try {
        const { data } = await axiosInstance.post(`/api/users/wishlist/${listingId}`);
        setWishlist(data.wishlist.map((id) => (typeof id === 'string' ? id : id._id || id)));
        toast.success(data.action === 'added' ? '❤️ Saved to wishlist' : 'Removed from wishlist');
      } catch (err) {
        // Revert
        setWishlist((prev) =>
          prev.includes(listingId)
            ? prev.filter((id) => id !== listingId)
            : [...prev, listingId]
        );
        toast.error(err.response?.data?.message || 'Failed to update wishlist');
      }
    },
    [token]
  );

  return (
    <WishlistContext.Provider value={{ wishlist, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
};
