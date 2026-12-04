const provinces = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya', 'Ardahan', 'Artvin',
  'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa',
  'Çanakkale', 'Çankırı', 'Çorum', 'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum',
  'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul', 'İzmir',
  'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kırıkkale', 'Kırklareli', 'Kırşehir',
  'Kilis', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir',
  'Niğde', 'Ordu', 'Osmaniye', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Şanlıurfa', 'Şırnak',
  'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak',
];
const fields = [
  ['title', 'Address title'], ['name', 'Name'], ['surname', 'Surname'], ['phone', 'Phone'],
  ['city', 'City (İl)'], ['district', 'District (İlçe)'], ['neighborhood', 'Neighborhood (Mahalle)'], ['details', 'Address'],
];
const control = 'mt-1 block w-full rounded border border-gray-300 bg-white p-2.5 font-normal';

export default function AddressForm({ address, busy, onSave, onCancel }) {
  const [neighborhood, ...lines] = (address?.neighborhood || '').split('\n');
  const values = { ...address, city: address?.city?.toLocaleLowerCase('tr'), neighborhood, details: lines.join('\n') };

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(data)) {
      data[key] = data[key].trim();
      if (!data[key]) {
        form.elements[key].focus();
        return;
      }
    }
    const { details, ...payload } = data;
    // The API stores the neighborhood and street details in a single field.
    payload.neighborhood += '\n' + details;
    if (address) payload.id = address.id;
    onSave(payload);
  }

  return (
    <form onSubmit={submit} className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-5">
      <fieldset disabled={busy}>
        <legend className="mb-4 text-lg font-bold">{address ? 'Edit address' : 'Add address'}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label]) => (
            <label key={key} className={`text-sm font-semibold ${key === 'details' ? 'sm:col-span-2' : ''}`}>
              {label}
              {key === 'city' ? (
                <select required name={key} className={control} defaultValue={values.city || ''}>
                  <option value="">Select a city</option>
                  {values.city && !provinces.some(city => city.toLocaleLowerCase('tr') === values.city) &&
                    <option value={values.city}>{address.city}</option>}
                  {provinces.map(city => <option key={city} value={city.toLocaleLowerCase('tr')}>{city}</option>)}
                </select>
              ) : key === 'details' ? (
                <textarea required name={key} rows={3} defaultValue={values.details} className={control} placeholder="Street, building and door number" />
              ) : (
                <input required name={key} type={key === 'phone' ? 'tel' : 'text'} defaultValue={values[key] || ''} className={control} />
              )}
            </label>
          ))}
        </div>
        <div className="mt-5 flex gap-4">
          <button type="submit" className="rounded bg-[#23856D] px-5 py-2 font-semibold text-white">Save address</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
