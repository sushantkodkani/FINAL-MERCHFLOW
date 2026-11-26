package com.example.ecommercebackend.service;

import com.example.ecommercebackend.dto.CustomerRequest;
import com.example.ecommercebackend.dto.CustomerResponse;
import com.example.ecommercebackend.entity.Customer;
import com.example.ecommercebackend.exception.ConflictException;
import com.example.ecommercebackend.exception.ResourceNotFoundException;
import com.example.ecommercebackend.repository.CustomerRepository;
import com.example.ecommercebackend.repository.SalesOrderRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CustomerService {

	private final CustomerRepository customers;
	private final SalesOrderRepository orders;

	public CustomerService(CustomerRepository customers, SalesOrderRepository orders) {
		this.customers = customers;
		this.orders = orders;
	}

	@Transactional(readOnly = true)
	public List<CustomerResponse> findAll() {
		return customers.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public CustomerResponse findById(Long id) {
		return toResponse(findCustomer(id));
	}

	public CustomerResponse create(CustomerRequest request) {
		if (customers.existsByCustomerCodeIgnoreCase(request.customerCode().trim())) {
			throw new ConflictException("Customer code is already in use");
		}
		Customer customer = new Customer();
		apply(customer, request);
		return toResponse(customers.save(customer));
	}

	public CustomerResponse update(Long id, CustomerRequest request) {
		Customer customer = findCustomer(id);
		if (customers.existsByCustomerCodeIgnoreCaseAndCustomerIdNot(request.customerCode().trim(), id)) {
			throw new ConflictException("Customer code is already in use");
		}
		apply(customer, request);
		return toResponse(customers.save(customer));
	}

	public void delete(Long id) {
		Customer customer = findCustomer(id);
		if (orders.existsByCustomer_CustomerId(id)) {
			throw new ConflictException("Cannot delete a customer with order history");
		}
		customers.delete(customer);
	}

	private void apply(Customer customer, CustomerRequest request) {
		customer.setCustomerCode(request.customerCode().trim());
		customer.setFullName(request.fullName().trim());
		customer.setEmail(request.email().trim());
		customer.setPhone(request.phone().trim());
		customer.setBillingAddress(request.billingAddress().trim());
		customer.setShippingAddress(request.shippingAddress().trim());
	}

	private Customer findCustomer(Long id) {
		return customers.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Customer " + id + " was not found"));
	}

	private CustomerResponse toResponse(Customer customer) {
		return new CustomerResponse(customer.getCustomerId(), customer.getCustomerCode(), customer.getFullName(),
				customer.getEmail(), customer.getPhone(), customer.getBillingAddress(), customer.getShippingAddress());
	}
}
