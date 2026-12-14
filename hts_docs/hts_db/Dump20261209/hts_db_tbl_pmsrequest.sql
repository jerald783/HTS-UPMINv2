-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: hts_db
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `tbl_pmsrequest`
--

DROP TABLE IF EXISTS `tbl_pmsrequest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tbl_pmsrequest` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `Email` varchar(150) NOT NULL,
  `EndUserCustodian` varchar(150) NOT NULL,
  `OfficeLocation` varchar(150) NOT NULL,
  `PreferredDateTime` datetime DEFAULT NULL,
  `Status` varchar(50) NOT NULL DEFAULT 'Pending',
  `DateRequested` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tbl_pmsrequest`
--

LOCK TABLES `tbl_pmsrequest` WRITE;
/*!40000 ALTER TABLE `tbl_pmsrequest` DISABLE KEYS */;
INSERT INTO `tbl_pmsrequest` VALUES (1,'jeraldtulibao@gmail.com','JERALD TULIBAO','OVCAAD','2026-11-19 09:11:00','Approved','2026-11-16 17:11:48'),(2,'jeraldtulibao@gmail.com','JERALD TULIBAO','OVCAAD','2026-11-19 09:00:00','Cancelled','2026-11-16 18:12:52'),(3,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','OVCAAD','2026-11-16 09:00:00','Cancelled','2026-11-16 19:03:36'),(4,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','OVCAAD','2026-11-25 09:00:00','Approved','2026-11-24 22:25:37'),(5,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','dasd','2026-11-25 10:00:00','Pending','2026-11-24 22:59:02'),(6,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','OVCAAD','2026-11-25 11:00:00','Pending','2026-11-24 22:59:57'),(7,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','dasd','2026-11-25 13:00:00','Rejected','2026-11-24 23:06:33'),(8,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','OVCAAD','2026-11-26 09:00:00','Approved','2026-11-24 23:34:52'),(9,'jeraldtulibao@gmail.com','JUAN DELA CRUZ','OVCAAD','2026-11-26 10:00:00','Pending','2026-11-24 23:36:07');
/*!40000 ALTER TABLE `tbl_pmsrequest` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 15:48:22
