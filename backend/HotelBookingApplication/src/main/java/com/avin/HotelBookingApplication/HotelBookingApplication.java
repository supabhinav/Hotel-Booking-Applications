package com.avin.HotelBookingApplication;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.File;

@SpringBootApplication
public class HotelBookingApplication {

	public static void main(String[] args) {
		useSafeSocketDirOnWindows();
		SpringApplication.run(HotelBookingApplication.class, args);
	}

	/**
	 * On Windows, Java's networking uses Unix-domain socket files in the temp folder. When the
	 * Windows user name contains a space, that folder can be one where those sockets fail, and the
	 * web server cannot start ("Unable to establish loopback connection"). Unless the location is
	 * already configured, use a ".run" folder in the working directory instead. Must run before any
	 * networking code, so it is the first thing main() does.
	 */
	private static void useSafeSocketDirOnWindows() {
		boolean windows = System.getProperty("os.name", "").toLowerCase().startsWith("windows");
		if (!windows || System.getProperty("jdk.net.unixdomain.tmpdir") != null) {
			return;
		}
		File dir = new File(System.getProperty("user.dir"), ".run");
		if (dir.isDirectory() || dir.mkdirs()) {
			System.setProperty("jdk.net.unixdomain.tmpdir", dir.getAbsolutePath());
		}
	}
}
