## 🧩 CRUD KomponenServis

### 1️⃣ Create KomponenServis

- **Endpoint:** `POST /api/komponen-servis`
- **Deskripsi:** Menambahkan komponen ke servis tertentu.
- **Body (JSON):**

```json
{
  "servis": {
    "id": 7
  },
  "komponen": {
    "id": 1
  },
  "jumlah": 1,
  "catatan": "Ganti oli mesin"
}
```

**📄 Docs:** Hasil pengujian endpoint create komponen-servis berhasil menambahkan komponen terkait servis tertentu ke database.
![Create KomponenServis](../images/backend/create_komponen_servis.png)

---

### 2️⃣ Read Semua KomponenServis

- **Endpoint:** `GET /api/komponen-servis`
- **Deskripsi:** Mengambil semua data komponen-servis yang terdaftar.
- **Response (JSON):**

```json
[
  {
    "id": 21,
    "servis": {
      "id": 7,
      "kendaraan": {
        "id": 5,
        "user": {
          "id": 8,
          "role": "USER",
          "nama": "Budi Mulya",
          "username": "Budi",
          "noHp": "082220649676",
          "createdAt": "2025-11-06T11:14:30"
        },
        "noPolisi": "AB1232BS",
        "merk": "Honda",
        "tipe": "civic",
        "tahun": 2001,
        "createdAt": "2025-11-06T11:14:46"
      },
      "tanggalMasuk": "2025-11-06",
      "tanggalSelesai": null,
      "status": "DIPROSSES",
      "createdAt": "2025-11-06T12:10:54"
    },
    "komponen": {
      "id": 1,
      "nama": "Oli Mesin",
      "harga": 150000,
      "stock": 20
    },
    "jumlah": 1,
    "hargaSaatItu": 150000,
    "catatan": "Ganti oli mesin",
    "servisMap": {
      "id": 7,
      "tanggalMasuk": "2025-11-06",
      "tanggalSelesai": null,
      "status": "DIPROSSES"
    }
  }
]
```

**📄 Docs:** Hasil pengujian endpoint read semua komponen-servis menampilkan seluruh data komponen yang digunakan dalam servis.
![Read KomponenServis](../images/backend/read_komponen_servis.png)

---

### 3️⃣ Read KomponenServis by ID

- **Endpoint:** `GET /api/komponen-servis/{id}`
- **Deskripsi:** Mengambil data komponen-servis berdasarkan `id`.
- **Response (JSON):**

```json
{
  "id": 21,
  "servis": {
    "id": 7,
    "kendaraan": {
      "id": 5,
      "user": {
        "id": 8,
        "role": "USER",
        "nama": "Budi Mulya",
        "username": "Budi",
        "noHp": "082220649676",
        "createdAt": "2025-11-06T11:14:30"
      },
      "noPolisi": "AB1232BS",
      "merk": "Honda",
      "tipe": "civic",
      "tahun": 2001,
      "createdAt": "2025-11-06T11:14:46"
    },
    "tanggalMasuk": "2025-11-06",
    "tanggalSelesai": null,
    "status": "DIPROSSES",
    "createdAt": "2025-11-06T12:10:54"
  },
  "komponen": {
    "id": 1,
    "nama": "Oli Mesin",
    "harga": 150000,
    "stock": 20
  },
  "jumlah": 1,
  "hargaSaatItu": 150000,
  "catatan": "Ganti oli mesin",
  "servisMap": {
    "id": 7,
    "tanggalMasuk": "2025-11-06",
    "tanggalSelesai": null,
    "status": "DIPROSSES"
  }
}
```

**📄 Docs:** Hasil pengujian endpoint read semua komponen-servis menampilkan seluruh data komponen yang digunakan dalam servis.
![Read KomponenServis](../images/backend/read_komponen_servis_by_id.png)

---

### 4️⃣ Update KomponenServis

- **Endpoint:** `PUT /api/komponen-servis/{id}`
- **Deskripsi:** Mengubah data komponen-servis yang sudah ada, misal jumlah atau catatan.
- **Path Parameter:**

  - `id` → ID dari komponen-servis yang ingin diupdate.

- **Body (JSON):**

```json
{
  "servis": {
    "id": 7
  },
  "komponen": {
    "id": 1
  },
  "jumlah": 2,
  "catatan": "Ganti oli mesin + filter"
}
```

- **Response (JSON):**

```json
{
  "id": 21,
  "servis": {
    "id": 7,
    "kendaraan": {
      "id": 5,
      "user": {
        "id": 8,
        "role": "USER",
        "nama": "Budi Mulya",
        "username": "Budi",
        "noHp": "082220649676",
        "createdAt": "2025-11-06T11:14:30"
      },
      "noPolisi": "AB1232BS",
      "merk": "Honda",
      "tipe": "civic",
      "tahun": 2001,
      "createdAt": "2025-11-06T11:14:46"
    },
    "tanggalMasuk": "2025-11-06",
    "tanggalSelesai": null,
    "status": "DIPROSSES",
    "createdAt": "2025-11-06T12:10:54"
  },
  "komponen": {
    "id": 1,
    "nama": "Oli Mesin",
    "harga": 150000,
    "stock": 20
  },
  "jumlah": 2,
  "hargaSaatItu": 150000,
  "catatan": "Ganti oli mesin + filter",
  "servisMap": {
    "id": 7,
    "tanggalMasuk": "2025-11-06",
    "tanggalSelesai": null,
    "status": "DIPROSSES"
  }
}
```

**📄 Docs:** Hasil pengujian endpoint update berhasil mengubah jumlah dan catatan komponen yang digunakan dalam servis.
![Update KomponenServis](../images/backend/update_komponen_servis.png)

---

### 5️⃣ Delete KomponenServis

- **Endpoint:** `DELETE /api/komponen-servis/{id}`
- **Deskripsi:** Menghapus data komponen-servis berdasarkan `id`.
- **Path Parameter:**

  - `id` → ID dari komponen-servis yang ingin dihapus.

- **Response (JSON):**

```json
{
  "message": "Berhasil dihapus."
}
```

**📄 Docs:** Hasil pengujian endpoint delete berhasil menghapus komponen-servis dari database.
![Delete KomponenServis](../images/backend/delete_komponen_servis.png)

---
