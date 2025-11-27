-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Nov 11, 2025 at 06:15 PM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `bengkeldb`
--

-- --------------------------------------------------------

--
-- Table structure for table `kendaraan`
--

CREATE TABLE `kendaraan` (
  `kendaraan_id` int(11) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `merk` varchar(50) DEFAULT NULL,
  `no_polisi` varchar(20) NOT NULL,
  `tahun` int(11) DEFAULT NULL,
  `tipe` varchar(50) DEFAULT NULL,
  `user_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kendaraan`
--

INSERT INTO `kendaraan` (`kendaraan_id`, `created_at`, `merk`, `no_polisi`, `tahun`, `tipe`, `user_id`) VALUES
(13, '2025-11-11 23:11:37.000000', 'Honda', 'AB 2039 CC', 2005, 'Civic', 10);

-- --------------------------------------------------------

--
-- Table structure for table `komponen`
--

CREATE TABLE `komponen` (
  `komponen_id` int(11) NOT NULL,
  `harga` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `stock` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `komponen`
--

INSERT INTO `komponen` (`komponen_id`, `harga`, `nama`, `stock`) VALUES
(1, 150000, 'Oli Mesin', 20);

-- --------------------------------------------------------

--
-- Table structure for table `komponen_servis`
--

CREATE TABLE `komponen_servis` (
  `komponen_servis_id` int(11) NOT NULL,
  `catatan` text DEFAULT NULL,
  `harga_saat_itu` int(11) NOT NULL,
  `jumlah` int(11) NOT NULL,
  `komponen_id` int(11) NOT NULL,
  `servis_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `komponen_servis`
--

INSERT INTO `komponen_servis` (`komponen_servis_id`, `catatan`, `harga_saat_itu`, `jumlah`, `komponen_id`, `servis_id`) VALUES
(24, NULL, 150000, 1, 1, 10);

-- --------------------------------------------------------

--
-- Table structure for table `layanan`
--

CREATE TABLE `layanan` (
  `layanan_id` int(11) NOT NULL,
  `durasi` int(11) NOT NULL,
  `harga` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `layanan`
--

INSERT INTO `layanan` (`layanan_id`, `durasi`, `harga`, `nama`) VALUES
(2, 20, 15000, 'GANTI OLI');

-- --------------------------------------------------------

--
-- Table structure for table `layanan_servis`
--

CREATE TABLE `layanan_servis` (
  `layanan_servis_id` int(11) NOT NULL,
  `catatan` text DEFAULT NULL,
  `harga_saat_itu` int(11) NOT NULL,
  `jumlah` int(11) NOT NULL,
  `status` enum('pending','selesai') NOT NULL,
  `layanan_id` int(11) NOT NULL,
  `servis_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `layanan_servis`
--

INSERT INTO `layanan_servis` (`layanan_servis_id`, `catatan`, `harga_saat_itu`, `jumlah`, `status`, `layanan_id`, `servis_id`) VALUES
(2, NULL, 15000, 1, 'pending', 2, 10);

-- --------------------------------------------------------

--
-- Table structure for table `servis`
--

CREATE TABLE `servis` (
  `servis_id` int(11) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `status` enum('BATAL','DIPROSSES','SELESAI') NOT NULL,
  `tanggal_masuk` date NOT NULL,
  `tanggal_selesai` date DEFAULT NULL,
  `kendaraan_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `servis`
--

INSERT INTO `servis` (`servis_id`, `created_at`, `status`, `tanggal_masuk`, `tanggal_selesai`, `kendaraan_id`) VALUES
(10, '2025-11-11 23:17:58.000000', 'DIPROSSES', '2025-11-11', NULL, 13);

-- --------------------------------------------------------

--
-- Table structure for table `transaksi`
--

CREATE TABLE `transaksi` (
  `transaksi_id` int(11) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `jenis` enum('CASH','TRANSFER') NOT NULL,
  `status` enum('BELUM_BAYAR','SUDAH_BAYAR') DEFAULT NULL,
  `total` int(11) NOT NULL,
  `servis_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `transaksi`
--

INSERT INTO `transaksi` (`transaksi_id`, `created_at`, `jenis`, `status`, `total`, `servis_id`) VALUES
(1, '2025-11-11 23:17:58.000000', 'TRANSFER', 'BELUM_BAYAR', 165000, 10);

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `user_id` int(11) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `nama` varchar(100) DEFAULT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('ADMIN','USER') NOT NULL,
  `username` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`user_id`, `created_at`, `nama`, `no_hp`, `password`, `role`, `username`) VALUES
(1, '2025-11-06 09:02:05.000000', 'Admin Update', '082220649676', '123456', 'ADMIN', 'admin_upadate'),
(4, '2025-11-06 09:12:41.000000', 'Admin Sistem Dua', NULL, 'admin123', 'ADMIN', 'admin2'),
(6, '2025-11-06 09:46:08.000000', 'Duwi Anjar Ari Wibowo', '082220649676', '123456', 'USER', 'Anjar'),
(8, '2025-11-06 11:14:30.000000', 'Budi Mulya', '082220649676', '123456', 'USER', 'Budi'),
(9, '2025-11-10 08:33:10.000000', 'Admin Utama', '081234567890', '$2a$10$qFzsSwu5gUZOcSco09otIe5o/ziFnEA9IYmnnxTr7v63mQRHsJg7O', 'ADMIN', 'admin'),
(10, '2025-11-10 09:12:59.000000', 'user', '086373838373', '$2a$10$0o.vAMR6mllVrs35Eo7tSe3BbeRS7eIHo7LDKloBHr4m0jn.5604O', 'USER', 'user');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `kendaraan`
--
ALTER TABLE `kendaraan`
  ADD PRIMARY KEY (`kendaraan_id`),
  ADD UNIQUE KEY `UKahyafum34qp98ssbo4t45h2wi` (`no_polisi`),
  ADD KEY `FKpcm6l6htv4wcm4l0m026xcqqk` (`user_id`);

--
-- Indexes for table `komponen`
--
ALTER TABLE `komponen`
  ADD PRIMARY KEY (`komponen_id`);

--
-- Indexes for table `komponen_servis`
--
ALTER TABLE `komponen_servis`
  ADD PRIMARY KEY (`komponen_servis_id`),
  ADD KEY `FKtl03v82r49tjs8mvs4rkrq5ch` (`komponen_id`),
  ADD KEY `FK5ugtnlewhp8pwdvq38hp2ld7q` (`servis_id`);

--
-- Indexes for table `layanan`
--
ALTER TABLE `layanan`
  ADD PRIMARY KEY (`layanan_id`);

--
-- Indexes for table `layanan_servis`
--
ALTER TABLE `layanan_servis`
  ADD PRIMARY KEY (`layanan_servis_id`),
  ADD KEY `FKg29tg60iqrko68ng40r1dw43` (`layanan_id`),
  ADD KEY `FKl6iyksbeuo9fs9s1lndu3on1` (`servis_id`);

--
-- Indexes for table `servis`
--
ALTER TABLE `servis`
  ADD PRIMARY KEY (`servis_id`),
  ADD KEY `FKjclxvexyi4sxddd35xpr225j4` (`kendaraan_id`);

--
-- Indexes for table `transaksi`
--
ALTER TABLE `transaksi`
  ADD PRIMARY KEY (`transaksi_id`),
  ADD UNIQUE KEY `UKck4xfj53ocmkf8fw1554fspy7` (`servis_id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `UKsb8bbouer5wak8vyiiy4pf2bx` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `kendaraan`
--
ALTER TABLE `kendaraan`
  MODIFY `kendaraan_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `komponen`
--
ALTER TABLE `komponen`
  MODIFY `komponen_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `komponen_servis`
--
ALTER TABLE `komponen_servis`
  MODIFY `komponen_servis_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `layanan`
--
ALTER TABLE `layanan`
  MODIFY `layanan_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `layanan_servis`
--
ALTER TABLE `layanan_servis`
  MODIFY `layanan_servis_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `servis`
--
ALTER TABLE `servis`
  MODIFY `servis_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `transaksi`
--
ALTER TABLE `transaksi`
  MODIFY `transaksi_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `kendaraan`
--
ALTER TABLE `kendaraan`
  ADD CONSTRAINT `FKpcm6l6htv4wcm4l0m026xcqqk` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`);

--
-- Constraints for table `komponen_servis`
--
ALTER TABLE `komponen_servis`
  ADD CONSTRAINT `FK5ugtnlewhp8pwdvq38hp2ld7q` FOREIGN KEY (`servis_id`) REFERENCES `servis` (`servis_id`),
  ADD CONSTRAINT `FKtl03v82r49tjs8mvs4rkrq5ch` FOREIGN KEY (`komponen_id`) REFERENCES `komponen` (`komponen_id`);

--
-- Constraints for table `layanan_servis`
--
ALTER TABLE `layanan_servis`
  ADD CONSTRAINT `FKg29tg60iqrko68ng40r1dw43` FOREIGN KEY (`layanan_id`) REFERENCES `layanan` (`layanan_id`),
  ADD CONSTRAINT `FKl6iyksbeuo9fs9s1lndu3on1` FOREIGN KEY (`servis_id`) REFERENCES `servis` (`servis_id`);

--
-- Constraints for table `servis`
--
ALTER TABLE `servis`
  ADD CONSTRAINT `FKjclxvexyi4sxddd35xpr225j4` FOREIGN KEY (`kendaraan_id`) REFERENCES `kendaraan` (`kendaraan_id`);

--
-- Constraints for table `transaksi`
--
ALTER TABLE `transaksi`
  ADD CONSTRAINT `FK75dn35q665havq3yv19vs96fj` FOREIGN KEY (`servis_id`) REFERENCES `servis` (`servis_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
