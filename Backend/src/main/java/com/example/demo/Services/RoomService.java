package com.example.demo.Services;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.demo.Modal.Room;
import com.example.demo.Respository.RoomRespository;

@Service
public class RoomService {

    private final RoomRespository roomRepository;

    public RoomService(RoomRespository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public Optional<Room> getRoomById(Long id) {
        return roomRepository.findById(id);
    }

    public Room addRoom(Room room) {
        return roomRepository.save(room);
    }

    public Optional<Room> updateRoom(Long id, Room newData) {
        return roomRepository.findById(id).map(existing -> {
            existing.setRoomNumber(newData.getRoomNumber());
            existing.setType(newData.getType());
            existing.setBlock(newData.getBlock());
            existing.setStatus(newData.getStatus());
            existing.setCapacity(newData.getCapacity());
            return roomRepository.save(existing);
        });
    }

    public boolean deleteRoom(Long id) {
        if (!roomRepository.existsById(id)) return false;
        roomRepository.deleteById(id);
        return true;
    }
}
