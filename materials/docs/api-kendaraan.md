### **🧩 CRUD Kendaraan**

#### **1️⃣ Create Kendaraan**

- **Endpoint:** `POST /api/kendaraan/user/{userId}`
- **Deskripsi:** Menambahkan kendaraan baru untuk user tertentu.
- **Body (JSON):**

```json
{
  "noPolisi": "AB1234CD",
  "merk": "Toyota",
  "tipe": "Avanza",
  "tahun": 2020
}
```

**📄 Docs:**
Hasil pengujian endpoint create kendaraan pada Postman berhasil menambahkan kendaraan baru ke database untuk user dengan `userId` tertentu.
![Create Kendaraan](../images/backend/create_kendaraan.png)

---

#### **2️⃣ Read Semua Kendaraan**

- **Endpoint:** `GET /api/kendaraan`
- **Deskripsi:** Mengambil semua data kendaraan yang terdaftar di sistem.
- **Response (JSON):**

```json
[
  {
    "user": {
      "id": 6,
      "nama": "Duwi Anjar Ari Wibowo",
      "noHp": "082220649676",
      "kendaraan": [
        {
          "id": 1,
          "noPolisi": "AB1234CD",
          "merk": "Toyota",
          "tipe": "Avanza",
          "tahun": 2020,
          "createdAt": "2025-11-06T10:38:33"
        },
        {
          "id": 3,
          "noPolisi": "AB1232BB",
          "merk": "Honda",
          "tipe": "civic",
          "tahun": 2001,
          "createdAt": "2025-11-06T11:06:58"
        }
      ]
    }
  },
  {
    "user": {
      "id": 8,
      "nama": "Budi Mulya",
      "noHp": "082220649676",
      "kendaraan": [
        {
          "id": 5,
          "noPolisi": "AB1232BS",
          "merk": "Honda",
          "tipe": "civic",
          "tahun": 2001,
          "createdAt": "2025-11-06T11:14:46"
        }
      ]
    }
  }
]
```

**📄 Docs:**
Hasil pengujian endpoint read semua kendaraan dan user pemiliknya pada Postman menampilkan seluruh data kendaraan dari database.
![Read Kendaraan](../images/backend/read_kendaraan.png)

---

#### **3️⃣ Read Kendaraan by ID**

- **Endpoint:** `GET /api/kendaraan/{kendaraanId}`
- **Deskripsi:** Mengambil data kendaraan berdasarkan `kendaraanId`.
- **Response (JSON):**

```json
{
  "merk": "Honda",
  "noPolisi": "AB1232BB",
  "tahun": 2001,
  "id": 3,
  "tipe": "civic",
  "user": {
    "id": 6,
    "nama": "Duwi Anjar Ari Wibowo"
  }
}
```

**📄 Docs:**
Hasil pengujian endpoint read kendaraan by ID pada Postman berhasil menampilkan kendaraan dengan `id` yang diminta berserta user pemiliknya.
![Read Kendaraan by ID](../images/backend/read_kendaraan_by_id.png)

---

#### **4️⃣ Update Kendaraan**

- **Endpoint:** `PUT /api/kendaraan/{kendaraanId}`
- **Deskripsi:** Memperbarui data kendaraan berdasarkan `kendaraanId`.
- **Body (JSON):**

```json
{
  "noPolisi": "AB1234XY",
  "merk": "Toyota",
  "tipe": "Avanza Veloz",
  "tahun": 2021
}
```

**📄 Docs:**
Hasil pengujian endpoint update kendaraan pada Postman berhasil memperbarui data kendaraan sesuai dengan `kendaraanId` yang diberikan.
![Update Kendaraan](../images/backend/update_kendaraan.png)

---

#### **5️⃣ Delete Kendaraan**

- **Endpoint:** `DELETE /api/kendaraan/{kendaraanId}`
- **Deskripsi:** Menghapus data kendaraan berdasarkan `kendaraanId` dari database.

**📄 Docs:**
Hasil pengujian endpoint delete kendaraan pada Postman berhasil menghapus kendaraan dengan `kendaraanId` tertentu dari database.
![Delete Kendaraan](../images/backend/delete_kendaraan.png)
