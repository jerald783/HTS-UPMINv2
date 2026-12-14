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
-- Table structure for table `tbl_pmsrequest_items`
--

DROP TABLE IF EXISTS `tbl_pmsrequest_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tbl_pmsrequest_items` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `PmsRequestId` int NOT NULL,
  `ParNumber` varchar(100) NOT NULL,
  `EquipmentTypeBrand` varchar(150) NOT NULL,
  `PropertyAssetTag` varchar(100) NOT NULL,
  `ReasonRemarks` text NOT NULL,
  PRIMARY KEY (`Id`),
  KEY `fk_pmsrequest_items` (`PmsRequestId`),
  CONSTRAINT `fk_pmsrequest_items` FOREIGN KEY (`PmsRequestId`) REFERENCES `tbl_pmsrequest` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tbl_pmsrequest_items`
--

LOCK TABLES `tbl_pmsrequest_items` WRITE;
/*!40000 ALTER TABLE `tbl_pmsrequest_items` DISABLE KEYS */;
INSERT INTO `tbl_pmsrequest_items` VALUES (1,1,'11722','DESKTOP','26990','SLOW'),(2,1,'3213','PRINTER','32132321','Slow,performance'),(7,3,'1172','DESKTOP','26990','slow'),(8,3,'32133213','Printer','3213213','dasd'),(9,2,'1213','Desktop','321321','slow'),(10,4,'322323','32323','232323','32323232'),(11,5,'11722','Desktop','232323','dadasdsad'),(12,6,'dsad','Dekstop','26990','dsadsd'),(13,7,'dsa','3213123','3213','dsadsd'),(14,8,'dsa','32323','26990','dsadsad'),(15,9,'1172','DESKTOP','dsad','SLOW'),(16,9,'3213','Printer','dsad','dsadsadsaddsdsad');
/*!40000 ALTER TABLE `tbl_pmsrequest_items` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 15:48:23
