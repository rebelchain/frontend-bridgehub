import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Users, Search, SlidersHorizontal } from 'lucide-react';
import api, { unwrapData, unwrapMeta } from '../api/axios';
import EmptyState from '../components/ui/EmptyState';

const FALLBACK_IMAGES = [
  '/images/spaces/executive-suite.jpg',
  '/images/spaces/creative-hub.jpg',
  '/images/spaces/studio-room.jpg',
];

export default function Spaces() {
  const [spaces, setSpaces] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    name: '',
    minPrice: '',
    maxPrice: '',
    minCapacity: '',
    amenityId: '',
    sortBy: 'createdAt:desc',
    page: 1,
  });

  const fetchSpaces = useCallback(async (paramsObj) => {
    setLoading(true);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(paramsObj).filter(([, v]) => v !== '' && v !== null && v !== undefined),
      );
      const res = await api.get('/spaces', { params: cleanParams });
      setSpaces(unwrapData(res) || []);
      const resMeta = unwrapMeta(res);
      if (resMeta) {
        setMeta(resMeta);
      }
    } catch {
      setSpaces([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const cleanParams = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null && v !== undefined),
    );
    api
      .get('/spaces', { params: cleanParams })
      .then((res) => {
        if (!active) return;
        setSpaces(unwrapData(res) || []);
        const resMeta = unwrapMeta(res);
        if (resMeta) setMeta(resMeta);
      })
      .catch(() => {
        if (active) setSpaces([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters.page, filters.sortBy]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api
      .get('/amenities')
      .then((res) => setAmenities(unwrapData(res) || []))
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = { ...filters, page: 1 };
    setFilters(next);
    fetchSpaces(next);
  };

  const handleReset = () => {
    const reset = {
      name: '',
      minPrice: '',
      maxPrice: '',
      minCapacity: '',
      amenityId: '',
      sortBy: 'createdAt:desc',
      page: 1,
    };
    setFilters(reset);
    fetchSpaces(reset);
  };

  return (
    <div className="space-y-14">
      {/* Architectural Hero */}
      <section className="relative bg-ink overflow-hidden border border-line">
        <img
          src="/images/spaces/executive-suite.jpg"
          alt="BridgeHub Architectural Workspace"
          className="w-full h-[360px] md:h-[420px] object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-black/50 p-8 md:p-14 flex flex-col justify-between">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/80">
              Curated Coworking Network
            </p>
            <h1 className="text-[34px] md:text-[48px] font-medium leading-[1.15] tracking-[-0.02em] text-white">
              Architectural workspaces built for focus, sprints, and client meetings.
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="w-full max-w-2xl flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-softblack absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama ruangan atau lokasi di Surabaya..."
                className="ed-input pl-11 bg-paper"
                value={filters.name}
                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="ed-btn-white px-5"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filter
            </button>
            <button type="submit" className="ed-btn-primary px-7">
              Explore
            </button>
          </form>
        </div>
      </section>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <form onSubmit={handleSubmit} className="ed-card p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <p className="ed-label">Filter & Sorting</p>
            <button type="button" onClick={handleReset} className="ed-menu text-terracotta hover:underline">
              Reset All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1.5">
              <label className="ed-menu block text-softblack">Min Harga / Jam</label>
              <input
                type="number"
                placeholder="50000"
                className="ed-input"
                value={filters.minPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="ed-menu block text-softblack">Max Harga / Jam</label>
              <input
                type="number"
                placeholder="250000"
                className="ed-input"
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="ed-menu block text-softblack">Min Kapasitas</label>
              <input
                type="number"
                placeholder="4"
                className="ed-input"
                value={filters.minCapacity}
                onChange={(e) => setFilters((prev) => ({ ...prev, minCapacity: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="ed-menu block text-softblack">Fasilitas</label>
              <select
                className="ed-input"
                value={filters.amenityId}
                onChange={(e) => setFilters((prev) => ({ ...prev, amenityId: e.target.value }))}
              >
                <option value="">Semua Fasilitas</option>
                {amenities.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="ed-menu block text-softblack">Urutkan</label>
              <select
                className="ed-input"
                value={filters.sortBy}
                onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value, page: 1 }))}
              >
                <option value="createdAt:desc">Terbaru</option>
                <option value="pricePerHour:asc">Harga Terendah</option>
                <option value="pricePerHour:desc">Harga Tertinggi</option>
                <option value="capacity:desc">Kapasitas Terbesar</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="ed-btn-black">
              Apply Filters
            </button>
          </div>
        </form>
      )}

      {/* Catalog Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-1.5">
          <p className="ed-label">Verified Spaces</p>
          <h2 className="ed-h2">Available Rooms</h2>
        </div>
        <p className="text-[13px] text-softblack">
          Menampilkan <strong className="text-ink">{spaces.length}</strong> dari{' '}
          <strong className="text-ink">{meta.totalItems || spaces.length}</strong> ruangan terverifikasi
        </p>
      </div>

      {/* Spaces Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-[40px]">
          {[1, 2, 3].map((n) => (
            <div key={n} className="ed-card h-[420px] animate-pulse bg-stone/40" />
          ))}
        </div>
      ) : spaces.length === 0 ? (
        <EmptyState
          label="Catalog Empty"
          title="Tidak ada ruangan yang cocok"
          description="Coba ubah kata kunci pencarian atau reset filter untuk melihat semua ruangan yang telah disetujui."
          action={
            <button type="button" onClick={handleReset} className="ed-btn-primary">
              Reset Filter
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-[45px]">
          {spaces.map((space, idx) => {
            const imgSrc = space.imageUrl || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
            return (
              <article key={space.id} className="ed-card flex flex-col group">
                <div className="relative h-60 bg-stone overflow-hidden border-b border-line">
                  <img
                    src={imgSrc}
                    alt={space.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
                    }}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <span className="absolute top-4 left-4 bg-terracotta text-white px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em]">
                    Rp {Number(space.pricePerHour || 0).toLocaleString('id-ID')} / jam
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <h3 className="ed-h6">{space.name}</h3>
                    <p className="text-[13px] text-softblack flex items-start gap-2">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-terracotta" />
                      <span>{space.address}</span>
                    </p>
                    <p className="text-[13px] text-softblack flex items-center gap-2">
                      <Users className="w-4 h-4 shrink-0 text-softblack" />
                      <span>
                        Kapasitas {space.capacity} orang &middot; {String(space.openHour ?? 8).padStart(2, '0')}:00
                        &ndash;{String(space.closeHour ?? 22).padStart(2, '0')}:00 UTC
                      </span>
                    </p>

                    {space.amenities && space.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {space.amenities.slice(0, 4).map((item) => (
                          <span
                            key={item.id}
                            className="border border-line bg-cream px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] text-softblack"
                          >
                            {item.amenity?.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-line flex items-center justify-between">
                    <span className="text-[12px] text-softblack">
                      by <strong className="text-ink">{space.vendor?.name || 'Partner'}</strong>
                    </span>
                    <Link
                      to={`/spaces/${space.id}`}
                      className="inline-flex items-center gap-1.5 ed-menu text-terracotta hover:text-ink transition-colors"
                    >
                      Book Space
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={filters.page <= 1}
            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
            className="ed-btn-outline"
          >
            Previous
          </button>
          <span className="ed-menu text-softblack px-4">
            Page {meta.page} / {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={filters.page >= meta.totalPages}
            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
            className="ed-btn-outline"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
