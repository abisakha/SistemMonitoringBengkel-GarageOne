### **🧩 CRUD Servis**

#### **1️⃣ Create Servis**

- **Endpoint:** `POST /api/kendaraan/{kendaraanId}/servis`
- **Deskripsi:** Menambahkan servis baru untuk kendaraan tertentu.
- **Body (JSON):**

```json
{
  "tanggalMasuk": "2025-11-06",
  "status": "DIPROSSES"
}
```

**📄 Docs:**
Hasil pengujian endpoint create servis pada Postman berhasil menambahkan servis baru ke database untuk kendaraan dengan `kendaraanId` tertentu.
![Create Servis](../images/backend/create_servis.png)

---

#### **2️⃣ Read Semua Servis**

- **Endpoint:** `GET /api/servis`
- **Deskripsi:** Mengambil semua data servis yang terdaftar di sistem.
- **Response (JSON):**

```json
[
  {
    "tanggalMasuk": "2025-11-06",
    "komponenServis": [
      {
        "jumlah": 1,
        "catatan": "Ganti oli mesin",
        "id": 22,
        "hargaSaatItu": 150000,
        "komponen": {
          "nama": "Oli Mesin",
          "harga": 150000,
          "id": 1,
          "stock": 20
        }
      }
    ],
    "kendaraan": {
      "merk": "Honda",
      "noPolisi": "AB1232BS",
      "tahun": 2001,
      "id": 5,
      "tipe": "civic",
      "user": {
        "nama": "Budi Mulya",
        "noHp": "082220649676",
        "id": 8
      }
    },
    "tanggalSelesai": null,
    "id": 7,
    "status": "DIPROSSES"
  },
  {
    "tanggalMasuk": "2025-11-06",
    "komponenServis": [],
    "kendaraan": {
      "merk": "Honda",
      "noPolisi": "AB1232BS",
      "tahun": 2001,
      "id": 5,
      "tipe": "civic",
      "user": {
        "nama": "Budi Mulya",
        "noHp": "082220649676",
        "id": 8
      }
    },
    "tanggalSelesai": "2025-11-12",
    "id": 8,
    "status": "SELESAI"
  }
]
```

**📄 Docs:**
Hasil pengujian endpoint read semua servis pada Postman menampilkan seluruh data servis dari database.
![Read Servis](../images/backend/read_servis.png)

---

#### **3️⃣ Read Servis by ID**

- **Endpoint:** `GET /api/servis/{servisId}`
- **Deskripsi:** Mengambil data servis berdasarkan `servisId`.
- **Response (JSON):**

```json
{
  "tanggalMasuk": "2025-11-06",
  "komponenServis": [
    {
      "jumlah": 1,
      "catatan": "Ganti oli mesin",
      "id": 22,
      "hargaSaatItu": 150000,
      "komponen": {
        "nama": "Oli Mesin",
        "harga": 150000,
        "id": 1,
        "stock": 20
      }
    }
  ],
  "kendaraan": {
    "merk": "Honda",
    "noPolisi": "AB1232BS",
    "tahun": 2001,
    "id": 5,
    "tipe": "civic",
    "user": {
      "nama": "Budi Mulya",
      "noHp": "082220649676",
      "id": 8
    }
  },
  "tanggalSelesai": null,
  "id": 7,
  "status": "DIPROSSES"
}
```

**📄 Docs:**
Hasil pengujian endpoint read servis by ID pada Postman berhasil menampilkan servis dengan `servisId` yang diminta.
![Read Servis by ID](../images/backend/read_servis_by_id.png)

---

#### **4️⃣ Update Servis**

- **Endpoint:** `PUT /api/servis/{servisId}`
- **Deskripsi:** Memperbarui data servis berdasarkan `servisId`.
- **Body (JSON):**

```json
{
  "tanggalSelesai": "2025-11-12",
  "status": "SELESAI"
}
```

**📄 Docs:**
Hasil pengujian endpoint update servis pada Postman berhasil memperbarui data servis sesuai dengan `servisId` yang diberikan.
![Update Servis](../images/backend/update_servis.png)

---

#### **5️⃣ Delete Servis**

- **Endpoint:** `DELETE /api/servis/{servisId}`
- **Deskripsi:** Menghapus data servis berdasarkan `servisId` dari database.

**📄 Docs:**
Hasil pengujian endpoint delete servis pada Postman berhasil menghapus servis dengan `servisId` tertentu dari database.
![Delete Servis](../images/backend/delete_servis.png)
