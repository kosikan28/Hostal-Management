package com.example.demo.Respository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Modal.Room;

public interface RoomRespository extends JpaRepository<Room, Long> {
}
