const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sourcePath = path.join(__dirname, '..', 'public', 'js', 'module-content.js');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(sourcePath, 'utf8'), context);
const lessons = context.window.LMS_MODULE_LESSONS;

test('each module has a complete English lesson matching its Indonesian sections', () => {
    assert.deepEqual(Object.keys(lessons).sort(), ['1', '2', '3', '4']);

    Object.values(lessons).forEach(lesson => {
        assert.ok(lesson.en);
        assert.ok(lesson.en.title);
        assert.ok(lesson.en.introduction);
        assert.notEqual(lesson.en.title, lesson.title);
        assert.notEqual(lesson.en.introduction, lesson.introduction);
        assert.equal(lesson.en.sections.length, lesson.sections.length);

        lesson.sections.forEach((section, index) => {
            const translatedSection = lesson.en.sections[index];
            assert.ok(translatedSection.title);
            assert.notEqual(translatedSection.title, section.title);
            assert.equal((translatedSection.paragraphs || []).length, (section.paragraphs || []).length);
            assert.equal((translatedSection.items || []).length, (section.items || []).length);
            assert.equal(Boolean(translatedSection.ordered), Boolean(section.ordered));
            (section.paragraphs || []).forEach((paragraph, paragraphIndex) => {
                assert.notEqual(translatedSection.paragraphs[paragraphIndex], paragraph);
            });
            (section.items || []).forEach((item, itemIndex) => {
                assert.notEqual(translatedSection.items[itemIndex], item);
            });
        });
    });
});
