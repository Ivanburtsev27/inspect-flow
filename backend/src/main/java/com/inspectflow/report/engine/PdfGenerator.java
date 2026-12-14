package com.inspectflow.report.engine;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserType;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;

import org.springframework.stereotype.Component;

@Component
public class PdfGenerator {

    public byte[] generate(String html) {

        try (Playwright playwright = Playwright.create()) {

            try (Browser browser = playwright.chromium()
                    .launch(
                            new BrowserType.LaunchOptions()
                                    .setHeadless(true)
                    )) {

                Page page = browser.newPage();

                page.setContent(html);

                return page.pdf(
                        new Page.PdfOptions()
                                .setFormat("A4")
                                .setPrintBackground(true)
                                .setPreferCSSPageSize(true)
                );
            }
        }
    }
}