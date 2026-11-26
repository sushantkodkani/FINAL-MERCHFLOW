package com.example.ecommercebackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ecommercebackend.entity.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
	boolean existsByCustomerCodeIgnoreCase(String customerCode);

	boolean existsByCustomerCodeIgnoreCaseAndCustomerIdNot(String customerCode, Long customerId);
}
