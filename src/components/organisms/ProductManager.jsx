import { useState } from 'react';
import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { uploadImageToImgBB } from '../../services/imageUpload';
import { IMAGES } from '../../constants/images';

export function ProductManager({ products = [], onAddProduct, onDeleteProduct, onUpdateStock }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [imageMode, setImageMode] = useState('upload'); // 'upload' o 'preset'
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(IMAGES.divine);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isUploading, setIsUploading] = useState(false);

  const availablePresets = [
    { label: 'Divine Orb', src: IMAGES.divine },
    { label: 'Chaos Orb', src: IMAGES.chaos },
    { label: 'Mirror of Kalandra', src: IMAGES.mirror },
    { label: 'Exalted Orb', src: IMAGES.exalted }
  ];

  // Maneja la selección de archivo y genera la vista previa
  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Por favor selecciona un archivo de imagen válido.', type: 'error' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ text: 'La imagen es muy pesada. Elige una menor a 10 MB.', type: 'error' });
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    let finalSrc = selectedPreset;

    if (imageMode === 'upload') {
      if (!imageFile && !imagePreview) {
        setMessage({ text: 'Debes seleccionar una imagen desde tu archivo.', type: 'error' });
        return;
      }

      try {
        setIsUploading(true);
        setMessage({ text: 'Subiendo imagen a ImgBB...', type: 'info' });
        finalSrc = await uploadImageToImgBB(imageFile);
      } catch (uploadError) {
        setIsUploading(false);
        setMessage({ text: `Error al subir a ImgBB: ${uploadError.message}`, type: 'error' });
        return;
      } finally {
        setIsUploading(false);
      }
    }

    const res = await onAddProduct({ name, price, src: finalSrc });
    if (res?.ok) {
      setMessage({ text: res.message, type: 'success' });
      setName('');
      setPrice('');
      setImageFile(null);
      setImagePreview('');
    } else {
      setMessage({ text: res?.message || 'Error al agregar producto', type: 'error' });
    }
  };

  return (
    <div className="admin-panel-card" style={{ marginTop: 0 }}>
      <Text variant="h2" className="text-xl text-[#f3caa1] font-bold mb-2">
        📦 Gestión de Productos (Tienda)
      </Text>
      <Text variant="p" className="text-sm text-gray-400 mb-6">
        Agrega nuevos orbes u objetos a la tienda subiendo su imagen desde tu equipo o eligiendo una existente.
      </Text>

      {message.text && (
        <div className={`p-3 mb-4 rounded text-sm ${message.type === 'success' ? 'bg-green-900/60 text-green-200 border border-green-600' : 'bg-red-900/60 text-red-200 border border-red-600'}`}>
          {message.text}
        </div>
      )}

      {/* Formulario para agregar producto */}
      <form onSubmit={handleSubmit} className="mb-8 bg-[#12100e] p-4 sm:p-5 rounded border border-[#524434]/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="product-name" className="block text-xs text-[#ceaa7b] mb-1 font-semibold">Nombre del Objeto</label>
            <Input
              id="product-name"
              name="name"
              type="text"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Ancient Orb"
              required
              className="w-full bg-[#181614] border border-[#524434] text-white p-2.5 rounded text-base sm:text-sm outline-none focus:border-[#a37938]"
            />
          </div>

          <div>
            <label htmlFor="product-price" className="block text-xs text-[#ceaa7b] mb-1 font-semibold">Precio (USD)</label>
            <Input
              id="product-price"
              name="price"
              type="text"
              autoComplete="off"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Ej. 1.25 o $1.25 USD"
              required
              className="w-full bg-[#181614] border border-[#524434] text-white p-2.5 rounded text-base sm:text-sm outline-none focus:border-[#a37938]"
            />
          </div>
        </div>

        {/* Selector de modo de imagen */}
        <div className="mb-4">
          <label className="block text-xs text-[#ceaa7b] mb-2 font-semibold">Origen de la Imagen</label>
          <div className="flex flex-wrap gap-3 sm:gap-4 text-sm text-white mb-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="imageMode"
                value="upload"
                checked={imageMode === 'upload'}
                onChange={() => setImageMode('upload')}
              />
              Subir archivo desde mi equipo
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="imageMode"
                value="preset"
                checked={imageMode === 'preset'}
                onChange={() => setImageMode('preset')}
              />
              Elegir imagen predeterminada
            </label>
          </div>

          {imageMode === 'upload' ? (
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full sm:w-auto max-w-full text-xs text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#a37938] file:text-black hover:file:bg-[#ceaa7b] cursor-pointer"
              />
              {imagePreview && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">Vista previa:</span>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-10 h-10 object-contain rounded border border-[#a37938]"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <select
                value={selectedPreset}
                onChange={(e) => setSelectedPreset(e.target.value)}
                className="bg-[#181614] border border-[#524434] text-white p-2.5 rounded text-base sm:text-sm outline-none focus:border-[#a37938] w-full sm:w-auto"
              >
                {availablePresets.map(img => (
                  <option key={img.src} value={img.src}>{img.label}</option>
                ))}
              </select>
              <img
                src={selectedPreset}
                alt="Preset Preview"
                className="w-8 h-8 object-contain rounded border border-[#a37938]"
              />
            </div>
          )}
        </div>

        <div className="pt-2">
          <Button type="submit" className="btn-gold text-sm px-6 w-full sm:w-auto" disabled={isUploading}>
            {isUploading ? 'Subiendo imagen...' : '+ Agregar a Tienda'}
          </Button>
        </div>
      </form>

      {/* Tabla de productos actuales */}
      <div className="table-scroll-wrapper">
        <table className="responsive-table w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#524434] text-[#ceaa7b]">
              <th className="pb-3 px-2">Vista previa</th>
              <th className="pb-3 px-2">Nombre</th>
              <th className="pb-3 px-2">Precio</th>
              <th className="pb-3 px-2">Stock</th>
              <th className="pb-3 px-2 text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {products.map((item) => (
              <tr key={item.name} className="border-b border-[#524434]/40 hover:bg-[#201d19]">
                <td data-label="Vista previa" className="py-2 px-2">
                  <img src={item.src} alt={item.alt || item.name} className="w-10 h-10 object-contain rounded bg-[#0d0c0b] p-1 border border-[#332b21]" />
                </td>
                <td data-label="Nombre" className="py-2 px-2 font-medium text-white">{item.name}</td>
                <td data-label="Precio" className="py-2 px-2 text-[#e5c285]">{item.price}</td>
                <td data-label="Stock" className="py-2 px-2 text-gray-300">
                  <div className="flex items-center gap-2">
                    <span>{item.stock ?? 100}</span>
                    {onUpdateStock && item.id && (
                      <button
                        type="button"
                        onClick={() => {
                          const val = window.prompt(`Nuevo stock para ${item.name}:`, item.stock ?? 100);
                          if (val !== null && !isNaN(parseInt(val, 10))) {
                            onUpdateStock(item.id, parseInt(val, 10));
                          }
                        }}
                        className="text-xs text-[#ceaa7b] hover:underline p-1"
                        title="Editar stock"
                      >
                        ✏️
                      </button>
                    )}
                  </div>
                </td>
                <td data-label="Acción" className="py-2 px-2 text-right cell-actions">
                  <Button
                    className="btn-danger text-xs py-1 px-3"
                    onClick={() => onDeleteProduct(item.name)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
