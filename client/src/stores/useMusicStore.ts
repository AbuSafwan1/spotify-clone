import { axiosInstance } from "@/lib/axios";
import type { Album, Song, Stats } from "@/types";
import toast from "react-hot-toast";
import { create } from "zustand";

// FIX: helper aman untuk mengambil pesan error tanpa crash saat network error (error.response undefined)
const getErrorMessage = (error: any) =>
  error?.response?.data?.message || error?.message || "Something went wrong";

// FIX: hitung request aktif agar isLoading tidak mati prematur saat beberapa fetch berjalan paralel
let activeRequests = 0;

interface MusicStore {
  songs: Song[];
  albums: Album[];
  isLoading: boolean;
  error: string | null;
  currentAlbum: Album | null;
  featuredSongs: Song[];
  madeForYouSongs: Song[];
  trendingSongs: Song[];
  stats: Stats;

  fetchAlbums: () => Promise<void>;
  fetchAlbumById: (id: string) => Promise<void>;
  fetchFeaturedSongs: () => Promise<void>;
  fetchMadeForYouSongs: () => Promise<void>;
  fetchTrendingSongs: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchSongs: () => Promise<void>;
  deleteSong: (id: string) => Promise<void>;
  deleteAlbum: (id: string) => Promise<void>;
}

export const useMusicStore = create<MusicStore>((set) => {
  const startLoading = () => {
    activeRequests += 1;
    set({ isLoading: true, error: null });
  };

  const stopLoading = () => {
    activeRequests = Math.max(0, activeRequests - 1);
    set({ isLoading: activeRequests > 0 });
  };

  return {
    albums: [],
    songs: [],
    isLoading: false,
    error: null,
    currentAlbum: null,
    madeForYouSongs: [],
    featuredSongs: [],
    trendingSongs: [],
    stats: {
      totalSongs: 0,
      totalAlbums: 0,
      totalUsers: 0,
      totalArtists: 0,
    },

    deleteSong: async (id) => {
      startLoading();
      try {
        await axiosInstance.delete(`/admin/songs/${id}`);

        set((state) => ({
          songs: state.songs.filter((song) => song._id !== id),
        }));
        toast.success("Song deleted successfully");
      } catch (error: any) {
        console.log("Error in deleteSong", error);
        toast.error("Error deleting song");
      } finally {
        stopLoading();
      }
    },

    deleteAlbum: async (id) => {
      startLoading();
      try {
        await axiosInstance.delete(`/admin/albums/${id}`);
        set((state) => ({
          albums: state.albums.filter((album) => album._id !== id),
          // FIX: backend menghapus semua lagu milik album ini, filter berdasarkan albumId (bukan album.title)
          songs: state.songs.filter((song) => song.albumId !== id),
        }));
        toast.success("Album deleted successfully");
      } catch (error: any) {
        toast.error("Failed to delete album: " + getErrorMessage(error));
      } finally {
        stopLoading();
      }
    },

    fetchSongs: async () => {
      startLoading();
      try {
        const response = await axiosInstance.get("/songs");
        set({ songs: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },

    fetchStats: async () => {
      startLoading();
      try {
        const response = await axiosInstance.get("/stats");
        set({ stats: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },

    fetchAlbums: async () => {
      startLoading();
      try {
        const response = await axiosInstance.get("/albums");
        set({ albums: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },

    fetchAlbumById: async (id) => {
      startLoading();
      try {
        const response = await axiosInstance.get(`/albums/${id}`);
        set({ currentAlbum: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },

    fetchFeaturedSongs: async () => {
      startLoading();
      try {
        const response = await axiosInstance.get("/songs/featured");
        set({ featuredSongs: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },

    fetchMadeForYouSongs: async () => {
      startLoading();
      try {
        const response = await axiosInstance.get("/songs/made-for-you");
        set({ madeForYouSongs: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },

    fetchTrendingSongs: async () => {
      startLoading();
      try {
        const response = await axiosInstance.get("/songs/trending");
        set({ trendingSongs: response.data });
      } catch (error: any) {
        set({ error: getErrorMessage(error) });
      } finally {
        stopLoading();
      }
    },
  };
});
