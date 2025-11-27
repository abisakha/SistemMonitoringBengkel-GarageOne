### **🧩 CRUD User**

#### **1️⃣ Create User**

- **Endpoint:** `POST /api/users`
- **Deskripsi:** Menambahkan data user baru dengan role otomatis `USER`.
- **Body (JSON):**

```json
{
  "nama": "Duwi Anjar",
  "username": "anjar",
  "password": "12345",
  "no_hp": "082220649676
}
```

**📄 Docs:**
Hasil pengujian endpoint create user pada Postman berhasil menambahkan data baru ke database dengan role USER`.
![Create User](../images/backend/create_user.png)

---

#### **2️⃣ Read User**

- **Endpoint:** `GET /api/users`
- **Deskripsi:** Mengambil semua data user yang terdaftar di sistem.
- **Response (JSON):**

```json
[
  {
    "id": 6,
    "role": "USER",
    "nama": "Duwi Anjar Ari Wibowo",
    "username": "Anjar",
    "password": "123456",
    "noHp": "082220649676",
    "createdAt": "2025-11-06T09:46:08"
  },
  {
    "id": 7,
    "role": "USER",
    "nama": "Budi Mulya",
    "username": "Budi",
    "password": "123456",
    "noHp": "082220649676",
    "createdAt": "2025-11-06T09:47:43"
  }
]
```

**📄 Docs:**
Hasil pengujian endpoint read user pada Postman menampilkan seluruh data user dari database.
![Read User](../images/backend/read_user.png)

---

#### **3️⃣ Read User by ID**

- **Endpoint:** `GET /api/users/{id}`
- **Deskripsi:** Mengambil data user berdasarkan `id` tertentu.
- **Response (JSON):**

```json
{
  "id": 6,
  "role": "USER",
  "nama": "Duwi Anjar Ari Wibowo",
  "username": "Anjar",
  "password": "123456",
  "noHp": "082220649676",
  "createdAt": "2025-11-06T09:46:08"
}
```

**📄 Docs:**
Hasil pengujian endpoint read user by id pada Postman berhasil menampilkan data user dengan `id` yang diminta.
![Read User by ID](../images/backend/read_user_by_id.png)

---

#### **4️⃣ Update User**

- **Endpoint:** `PUT /api/users/{id}`
- **Deskripsi:** Memperbarui data user berdasarkan `id`.
- **Body (JSON):**

```json
{
  "nama": "Budi Update",
  "username": "Budiup",
  "password": "333333",
  "noHp": "082220649777"
}
```

**📄 Docs:**
Hasil pengujian endpoint update user pada Postman berhasil memperbarui data user sesuai dengan `id` yang diberikan.
![Update User](../images/backend/update_user.png)

---

#### **5️⃣ Delete User**

- **Endpoint:** `DELETE /api/users/{id}`
- **Deskripsi:** Menghapus data user berdasarkan `id` dari database.

**📄 Docs:**
Hasil pengujian endpoint delete user pada Postman berhasil menghapus data user dengan `id` tertentu dari database.
![Delete User](../images/backend/delete_user.png)
