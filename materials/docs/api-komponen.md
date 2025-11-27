# Dokumentasi API Backend

## 🧩 CRUD Komponen

### 1️⃣ Create Komponen

- **Endpoint:** `POST /api/komponen`
- **Deskripsi:** Menambahkan komponen baru ke database.
- **Body (JSON):**

```json
{
  "nama": "Oli Mesin",
  "harga": 150000,
  "stock": 20
}
```

**📄 Docs:** Hasil pengujian endpoint create komponen pada Postman berhasil menambahkan komponen baru ke database.
![Create Komponen](../images/backend/create_komponen.png)

---

### 2️⃣ Read Semua Komponen

- **Endpoint:** `GET /api/komponen`
- **Deskripsi:** Mengambil semua data komponen yang terdaftar di sistem.
- **Response (JSON):**

```json
[
  {
    "id": 1,
    "nama": "Oli Mesin",
    "harga": 150000,
    "stock": 20
  },
  {
    "id": 3,
    "nama": "Busi Racing",
    "harga": 15000,
    "stock": 2
  }
]
```

**📄 Docs:** Hasil pengujian endpoint read semua komponen menampilkan seluruh data komponen dari database.
![Read Komponen](../images/backend/read_komponen.png)

---

### 3️⃣ Read Komponen by ID

- **Endpoint:** `GET /api/komponen/{komponenId}`
- **Deskripsi:** Mengambil data komponen berdasarkan `komponenId`.
- **Response (JSON):**

```json
{
  "id": 3,
  "nama": "Busi Racing",
  "harga": 15000,
  "stock": 2
}
```

**📄 Docs:** Hasil pengujian endpoint read komponen by ID berhasil menampilkan komponen dengan `id` yang diminta.
![Read Komponen by ID](../images/backend/read_komponen_by_id.png)

---

### 4️⃣ Update Komponen

- **Endpoint:** `PUT /api/komponen/{komponenId}`
- **Deskripsi:** Memperbarui data komponen berdasarkan `komponenId`.
- **Body (JSON):**

```json
{
  "nama": "Oli Mesin Premium",
  "harga": 175000,
  "stock": 25
}
```

**📄 Docs:** Hasil pengujian endpoint update komponen berhasil memperbarui data komponen sesuai dengan `komponenId` yang diberikan.
![Update Komponen](../images/backend/update_komponen.png)

---

### 5️⃣ Delete Komponen

- **Endpoint:** `DELETE /api/komponen/{komponenId}`
- **Deskripsi:** Menghapus data komponen berdasarkan `komponenId` dari database.
  **📄 Docs:** Hasil pengujian endpoint delete komponen berhasil menghapus komponen dengan `komponenId` tertentu dari database.
  ![Delete Komponen](../images/backend/delete_komponen.png)

---
