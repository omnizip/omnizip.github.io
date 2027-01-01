/* @ts-self-types="./omnizip_wasm.d.ts" */

/**
 * An opened omnizip archive.
 */
export class Archive {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ArchiveFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_archive_free(ptr, 0);
    }
    /**
     * Entry metadata in archive order.
     * @returns {ArchiveEntryInfo[]}
     */
    entries() {
        const ret = wasm.archive_entries(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Extract all regular files into `{path, content}` records.
     * @returns {ArchiveFile[]}
     */
    extract() {
        const ret = wasm.archive_extract(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Extract all entries under an in-memory path prefix, honoring the
     * archive-core security policy (rejects traversal/absolute paths).
     * @returns {ArchiveFile[]}
     */
    extract_safe() {
        const ret = wasm.archive_extract_safe(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Entry names in archive order.
     * @returns {string[]}
     */
    names() {
        const ret = wasm.archive_names(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Open an archive from bytes. Optional password for 7z/RAR.
     * @param {Uint8Array | number[]} data
     * @param {string | null} [password]
     */
    constructor(data, password) {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = isLikeNone(password) ? 0 : passStringToWasm0(password, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.archive_new(ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ArchiveFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Read one entry by index.
     * @param {number} index
     * @returns {Uint8Array}
     */
    read(index) {
        const ret = wasm.archive_read(this.__wbg_ptr, index);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Read one entry by name.
     * @param {string} name
     * @returns {Uint8Array}
     */
    read_by_name(name) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.archive_read_by_name(this.__wbg_ptr, ptr0, len0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v2;
    }
}
if (Symbol.dispose) Archive.prototype[Symbol.dispose] = Archive.prototype.free;

/**
 * One archive entry's metadata.
 */
export class ArchiveEntryInfo {
    static __wrap(ptr) {
        const obj = Object.create(ArchiveEntryInfo.prototype);
        obj.__wbg_ptr = ptr;
        ArchiveEntryInfoFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ArchiveEntryInfoFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_archiveentryinfo_free(ptr, 0);
    }
    /**
     * @returns {bigint | undefined}
     */
    get compressed_size() {
        const ret = wasm.__wbg_get_archiveentryinfo_compressed_size(this.__wbg_ptr);
        return ret[0] === 0 ? undefined : BigInt.asUintN(64, ret[1]);
    }
    /**
     * @returns {number | undefined}
     */
    get crc32() {
        const ret = wasm.__wbg_get_archiveentryinfo_crc32(this.__wbg_ptr);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * @returns {string}
     */
    get kind() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_archiveentryinfo_kind(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {string | undefined}
     */
    get link_target() {
        const ret = wasm.__wbg_get_archiveentryinfo_link_target(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * @returns {number | undefined}
     */
    get method() {
        const ret = wasm.__wbg_get_archiveentryinfo_method(this.__wbg_ptr);
        return ret === 0xFFFFFF ? undefined : ret;
    }
    /**
     * @returns {number | undefined}
     */
    get mode() {
        const ret = wasm.__wbg_get_archiveentryinfo_mode(this.__wbg_ptr);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * @returns {bigint | undefined}
     */
    get mtime() {
        const ret = wasm.__wbg_get_archiveentryinfo_mtime(this.__wbg_ptr);
        return ret[0] === 0 ? undefined : BigInt.asUintN(64, ret[1]);
    }
    /**
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_archiveentryinfo_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {bigint | undefined}
     */
    get size() {
        const ret = wasm.__wbg_get_archiveentryinfo_size(this.__wbg_ptr);
        return ret[0] === 0 ? undefined : BigInt.asUintN(64, ret[1]);
    }
    /**
     * @param {bigint | null} [arg0]
     */
    set compressed_size(arg0) {
        wasm.__wbg_set_archiveentryinfo_compressed_size(this.__wbg_ptr, !isLikeNone(arg0), isLikeNone(arg0) ? BigInt(0) : arg0);
    }
    /**
     * @param {number | null} [arg0]
     */
    set crc32(arg0) {
        wasm.__wbg_set_archiveentryinfo_crc32(this.__wbg_ptr, isLikeNone(arg0) ? Number.MAX_SAFE_INTEGER : (arg0) >>> 0);
    }
    /**
     * @param {string} arg0
     */
    set kind(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_archiveentryinfo_kind(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {string | null} [arg0]
     */
    set link_target(arg0) {
        var ptr0 = isLikeNone(arg0) ? 0 : passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_archiveentryinfo_link_target(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number | null} [arg0]
     */
    set method(arg0) {
        wasm.__wbg_set_archiveentryinfo_method(this.__wbg_ptr, isLikeNone(arg0) ? 0xFFFFFF : arg0);
    }
    /**
     * @param {number | null} [arg0]
     */
    set mode(arg0) {
        wasm.__wbg_set_archiveentryinfo_mode(this.__wbg_ptr, isLikeNone(arg0) ? Number.MAX_SAFE_INTEGER : (arg0) >>> 0);
    }
    /**
     * @param {bigint | null} [arg0]
     */
    set mtime(arg0) {
        wasm.__wbg_set_archiveentryinfo_mtime(this.__wbg_ptr, !isLikeNone(arg0), isLikeNone(arg0) ? BigInt(0) : arg0);
    }
    /**
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_archiveentryinfo_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {bigint | null} [arg0]
     */
    set size(arg0) {
        wasm.__wbg_set_archiveentryinfo_size(this.__wbg_ptr, !isLikeNone(arg0), isLikeNone(arg0) ? BigInt(0) : arg0);
    }
}
if (Symbol.dispose) ArchiveEntryInfo.prototype[Symbol.dispose] = ArchiveEntryInfo.prototype.free;

/**
 * One extracted in-memory archive file.
 */
export class ArchiveFile {
    static __wrap(ptr) {
        const obj = Object.create(ArchiveFile.prototype);
        obj.__wbg_ptr = ptr;
        ArchiveFileFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ArchiveFileFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_archivefile_free(ptr, 0);
    }
    /**
     * @returns {Uint8Array}
     */
    get content() {
        const ret = wasm.archivefile_content(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * @returns {string}
     */
    get path() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_archivefile_path(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @param {string} arg0
     */
    set path(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_archivefile_path(this.__wbg_ptr, ptr0, len0);
    }
}
if (Symbol.dispose) ArchiveFile.prototype[Symbol.dispose] = ArchiveFile.prototype.free;

/**
 * A parsed cabinet.
 */
export class Cabinet {
    static __wrap(ptr) {
        const obj = Object.create(Cabinet.prototype);
        obj.__wbg_ptr = ptr;
        CabinetFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        CabinetFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_cabinet_free(ptr, 0);
    }
    /**
     * Link `next` onto the end of this cabinet (returns the merge).
     * @param {Cabinet} other
     * @returns {Cabinet}
     */
    append(other) {
        _assertClass(other, Cabinet);
        const ptr = this.__destroy_into_raw();
        const ret = wasm.cabinet_append(ptr, other.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Cabinet.__wrap(ret[0]);
    }
    /**
     * Extract one file by record index.
     * @param {number} index
     * @returns {Uint8Array}
     */
    extract(index) {
        const ret = wasm.cabinet_extract(this.__wbg_ptr, index);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Extract one file by name, or `undefined` when absent.
     * @param {string} name
     * @returns {Uint8Array | undefined}
     */
    extract_by_name(name) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.cabinet_extract_by_name(this.__wbg_ptr, ptr0, len0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        let v2;
        if (ret[0] !== 0) {
            v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v2;
    }
    /**
     * File records in declaration order.
     * @returns {WasmFile[]}
     */
    files() {
        const ret = wasm.cabinet_files(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Folder records in declaration order.
     * @returns {WasmFolder[]}
     */
    folders() {
        const ret = wasm.cabinet_folders(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Parse a cabinet from its bytes.
     * @param {Uint8Array | number[]} data
     */
    constructor(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.cabinet_parse(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        CabinetFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Link `prev` in front of this cabinet (returns the merge).
     * @param {Cabinet} other
     * @returns {Cabinet}
     */
    prepend(other) {
        _assertClass(other, Cabinet);
        const ptr = this.__destroy_into_raw();
        const ret = wasm.cabinet_prepend(ptr, other.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Cabinet.__wrap(ret[0]);
    }
    /**
     * Every embedded cabinet in the data, in file order.
     * @param {Uint8Array | number[]} data
     * @returns {Cabinet[]}
     */
    static search(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.cabinet_search(ptr0, len0);
        var v2 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v2;
    }
}
if (Symbol.dispose) Cabinet.prototype[Symbol.dispose] = Cabinet.prototype.free;

/**
 * A parsed CHM (ITSF) archive.
 */
export class Chm {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ChmFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_chm_free(ptr, 0);
    }
    /**
     * Extract a file by directory name, or `undefined` when absent.
     * @param {string} name
     * @returns {Uint8Array | undefined}
     */
    extract(name) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.chm_extract(this.__wbg_ptr, ptr0, len0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        let v2;
        if (ret[0] !== 0) {
            v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v2;
    }
    /**
     * Extract every regular file.
     * @returns {WasmNamedBytes[]}
     */
    extract_all() {
        const ret = wasm.chm_extract_all(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Regular directory entries.
     * @returns {WasmChmFile[]}
     */
    files() {
        const ret = wasm.chm_files(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Parse a CHM archive from its bytes.
     * @param {Uint8Array | number[]} data
     */
    constructor(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.chm_parse(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ChmFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * `::DataSpace/...` system entries.
     * @returns {WasmChmFile[]}
     */
    system_files() {
        const ret = wasm.chm_system_files(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
}
if (Symbol.dispose) Chm.prototype[Symbol.dispose] = Chm.prototype.free;

/**
 * A parsed HLP file (QuickHelp or WinHelp).
 */
export class Hlp {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        HlpFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_hlp_free(ptr, 0);
    }
    /**
     * Extract a WinHelp internal file by name, or `undefined`.
     * @param {string} name
     * @returns {Uint8Array | undefined}
     */
    extract(name) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.hlp_extract(this.__wbg_ptr, ptr0, len0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        let v2;
        if (ret[0] !== 0) {
            v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v2;
    }
    /**
     * Extract every WinHelp internal file.
     * @returns {WasmNamedBytes[]}
     */
    extract_all() {
        const ret = wasm.hlp_extract_all(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * WinHelp internal file entries (empty for QuickHelp).
     * @returns {WasmHlpFile[]}
     */
    files() {
        const ret = wasm.hlp_files(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * `quickhelp`, `winhelp3` or `winhelp4`.
     * @returns {string}
     */
    format_name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.hlp_format_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Parse an HLP file from its bytes.
     * @param {Uint8Array | number[]} data
     */
    constructor(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.hlp_parse(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        HlpFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Number of QuickHelp topics (0 for WinHelp).
     * @returns {number}
     */
    topic_count() {
        const ret = wasm.hlp_topic_count(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Decompressed text of a QuickHelp topic.
     * @param {number} index
     * @returns {string}
     */
    topic_text(index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.hlp_topic_text(this.__wbg_ptr, index);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
}
if (Symbol.dispose) Hlp.prototype[Symbol.dispose] = Hlp.prototype.free;

/**
 * A parsed InstallShield cabinet-set header (`data1.hdr` bytes).
 */
export class InstallShieldHeader {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        InstallShieldHeaderFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_installshieldheader_free(ptr, 0);
    }
    /**
     * Component names.
     * @returns {string[]}
     */
    components() {
        const ret = wasm.installshieldheader_components(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Directory names.
     * @returns {string[]}
     */
    directories() {
        const ret = wasm.installshieldheader_directories(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * File groups.
     * @returns {WasmInstallShieldGroup[]}
     */
    file_groups() {
        const ret = wasm.installshieldheader_file_groups(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * File descriptors.
     * @returns {WasmInstallShieldFile[]}
     */
    files() {
        const ret = wasm.installshieldheader_files(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Header major version (5..19).
     * @returns {number}
     */
    major_version() {
        const ret = wasm.installshieldheader_major_version(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Parse header bytes (the header file, not a volume).
     * @param {Uint8Array | number[]} data
     */
    constructor(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.installshieldheader_parse(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        InstallShieldHeaderFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Total expanded size of all valid files.
     * @returns {number}
     */
    total_size() {
        const ret = wasm.installshieldheader_total_size(this.__wbg_ptr);
        return ret >>> 0;
    }
}
if (Symbol.dispose) InstallShieldHeader.prototype[Symbol.dispose] = InstallShieldHeader.prototype.free;

/**
 * A parsed LIT eBook archive.
 */
export class Lit {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        LitFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_lit_free(ptr, 0);
    }
    /**
     * Extract a file by internal name.
     * @param {string} name
     * @returns {Uint8Array}
     */
    extract(name) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.lit_extract(this.__wbg_ptr, ptr0, len0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v2;
    }
    /**
     * Directory files, optionally resolving manifest names.
     * @param {boolean} use_manifest
     * @returns {WasmLitFile[]}
     */
    files(use_manifest) {
        const ret = wasm.lit_files(this.__wbg_ptr, use_manifest);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Parse a LIT file from its bytes.
     * @param {Uint8Array | number[]} data
     */
    constructor(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.lit_parse(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        LitFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Decode a section's full stream.
     * @param {number} section_id
     * @returns {Uint8Array}
     */
    section_data(section_id) {
        const ret = wasm.lit_section_data(this.__wbg_ptr, section_id);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Transform sections.
     * @returns {WasmLitSection[]}
     */
    sections() {
        const ret = wasm.lit_sections(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
}
if (Symbol.dispose) Lit.prototype[Symbol.dispose] = Lit.prototype.free;

/**
 * Incremental codec decoder state (incremental engine state only).
 *
 * ```js
 * const dec = new StreamDecoder("zstd");
 * const a = dec.push(chunk1);          // decoded bytes available so far
 * const b = dec.push(chunk2, true);    // feed + finish, returns the tail
 * ```
 */
export class StreamDecoder {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        StreamDecoderFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_streamdecoder_free(ptr, 0);
    }
    /**
     * Finish the stream and return the remaining plaintext.
     * @returns {Uint8Array}
     */
    finish() {
        const ret = wasm.streamdecoder_finish(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Create a decoder for `codec`. When `expected_size` is given, finishing
     * verifies the total decoded length matches.
     * @param {string} codec
     * @param {number | null} [expected_size]
     */
    constructor(codec, expected_size) {
        const val2 = +(isLikeNone(expected_size) ? Number.MAX_SAFE_INTEGER : (expected_size) >>> 0);
        const ptr0 = passStringToWasm0(codec, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.streamdecoder_new(ptr0, len0, val2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        StreamDecoderFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Feed compressed bytes; returns the plaintext decoded so far. When
     * `is_final` is truthy the stream is also finished and any remaining
     * plaintext is appended to the returned bytes.
     * @param {Uint8Array | number[]} chunk
     * @param {boolean | null} [is_final]
     * @returns {Uint8Array}
     */
    push(chunk, is_final) {
        const ptr0 = passArray8ToWasm0(chunk, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.streamdecoder_push(this.__wbg_ptr, ptr0, len0, isLikeNone(is_final) ? 0xFFFFFF : is_final ? 1 : 0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v2;
    }
}
if (Symbol.dispose) StreamDecoder.prototype[Symbol.dispose] = StreamDecoder.prototype.free;

/**
 * Incremental codec encoder state (incremental engine state only).
 *
 * ```js
 * const enc = new StreamEncoder("zstd", 3);
 * const a = enc.push(chunk1);          // compressed bytes so far
 * const b = enc.push(chunk2, true);    // feed + finish, returns the tail
 * // or feed everything with push(chunk) and call enc.finish()
 * ```
 */
export class StreamEncoder {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        StreamEncoderFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_streamencoder_free(ptr, 0);
    }
    /**
     * Finish the stream and return the remaining compressed bytes.
     * @returns {Uint8Array}
     */
    finish() {
        const ret = wasm.streamencoder_finish(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Create an encoder for `codec` at optional `level` (codec default when
     * omitted). `chunk_size` (bytes) applies to the chunked codecs (`zstd`,
     * `bzip2`) and defaults to [`DEFAULT_CHUNK_SIZE`].
     * @param {string} codec
     * @param {number | null} [level]
     * @param {number | null} [chunk_size]
     */
    constructor(codec, level, chunk_size) {
        const val2 = +(isLikeNone(level) ? 0xFFFFFF : level);
        const val3 = +(isLikeNone(chunk_size) ? Number.MAX_SAFE_INTEGER : (chunk_size) >>> 0);
        const ptr0 = passStringToWasm0(codec, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.streamencoder_new(ptr0, len0, val2, val3);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        StreamEncoderFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Feed plaintext bytes; returns whatever compressed bytes have been
     * produced. When `is_final` is truthy the stream is also finished and
     * the remaining tail (header/trailer/final block/final frame) is
     * appended to the returned bytes.
     * @param {Uint8Array | number[]} chunk
     * @param {boolean | null} [is_final]
     * @returns {Uint8Array}
     */
    push(chunk, is_final) {
        const ptr0 = passArray8ToWasm0(chunk, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.streamencoder_push(this.__wbg_ptr, ptr0, len0, isLikeNone(is_final) ? 0xFFFFFF : is_final ? 1 : 0);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v2;
    }
}
if (Symbol.dispose) StreamEncoder.prototype[Symbol.dispose] = StreamEncoder.prototype.free;

/**
 * One CHM directory entry.
 */
export class WasmChmFile {
    static __wrap(ptr) {
        const obj = Object.create(WasmChmFile.prototype);
        obj.__wbg_ptr = ptr;
        WasmChmFileFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmChmFileFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmchmfile_free(ptr, 0);
    }
    /**
     * @returns {string}
     */
    get filename() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmchmfile_filename(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get length() {
        const ret = wasm.__wbg_get_wasmchmfile_length(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    get offset() {
        const ret = wasm.__wbg_get_wasmchmfile_offset(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    get section() {
        const ret = wasm.__wbg_get_wasmchmfile_section(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {string} arg0
     */
    set filename(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmchmfile_filename(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set length(arg0) {
        wasm.__wbg_set_wasmchmfile_length(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set offset(arg0) {
        wasm.__wbg_set_wasmchmfile_offset(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set section(arg0) {
        wasm.__wbg_set_wasmchmfile_section(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) WasmChmFile.prototype[Symbol.dispose] = WasmChmFile.prototype.free;

/**
 * One extracted file: the `/`-separated path and its decoded bytes.
 */
export class WasmExtracted {
    static __wrap(ptr) {
        const obj = Object.create(WasmExtracted.prototype);
        obj.__wbg_ptr = ptr;
        WasmExtractedFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmExtractedFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmextracted_free(ptr, 0);
    }
    /**
     * @returns {string}
     */
    get path() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmextracted_path(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @param {string} arg0
     */
    set path(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmextracted_path(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * The decoded content.
     * @returns {Uint8Array}
     */
    get content() {
        const ret = wasm.wasmextracted_content(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
}
if (Symbol.dispose) WasmExtracted.prototype[Symbol.dispose] = WasmExtracted.prototype.free;

/**
 * One file record.
 */
export class WasmFile {
    static __wrap(ptr) {
        const obj = Object.create(WasmFile.prototype);
        obj.__wbg_ptr = ptr;
        WasmFileFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmFileFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmfile_free(ptr, 0);
    }
    /**
     * Raw folder index (continuation markers included).
     * @returns {number}
     */
    get folder_index() {
        const ret = wasm.__wbg_get_wasmfile_folder_index(this.__wbg_ptr);
        return ret;
    }
    /**
     * File name as stored in the archive.
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmfile_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Uncompressed size in bytes.
     * @returns {number}
     */
    get size() {
        const ret = wasm.__wbg_get_wasmfile_size(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Raw folder index (continuation markers included).
     * @param {number} arg0
     */
    set folder_index(arg0) {
        wasm.__wbg_set_wasmfile_folder_index(this.__wbg_ptr, arg0);
    }
    /**
     * File name as stored in the archive.
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmfile_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * Uncompressed size in bytes.
     * @param {number} arg0
     */
    set size(arg0) {
        wasm.__wbg_set_wasmfile_size(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) WasmFile.prototype[Symbol.dispose] = WasmFile.prototype.free;

/**
 * One folder record.
 */
export class WasmFolder {
    static __wrap(ptr) {
        const obj = Object.create(WasmFolder.prototype);
        obj.__wbg_ptr = ptr;
        WasmFolderFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmFolderFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmfolder_free(ptr, 0);
    }
    /**
     * Number of data blocks.
     * @returns {number}
     */
    get blocks() {
        const ret = wasm.__wbg_get_wasmfolder_blocks(this.__wbg_ptr);
        return ret;
    }
    /**
     * Compression level bits.
     * @returns {number}
     */
    get level() {
        const ret = wasm.__wbg_get_wasmfolder_level(this.__wbg_ptr);
        return ret;
    }
    /**
     * Compression method name (`none`/`mszip`/`quantum`/`lzx`/`unknown`).
     * @returns {string}
     */
    get method() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmfolder_method(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Number of data blocks.
     * @param {number} arg0
     */
    set blocks(arg0) {
        wasm.__wbg_set_wasmfolder_blocks(this.__wbg_ptr, arg0);
    }
    /**
     * Compression level bits.
     * @param {number} arg0
     */
    set level(arg0) {
        wasm.__wbg_set_wasmfolder_level(this.__wbg_ptr, arg0);
    }
    /**
     * Compression method name (`none`/`mszip`/`quantum`/`lzx`/`unknown`).
     * @param {string} arg0
     */
    set method(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmfolder_method(this.__wbg_ptr, ptr0, len0);
    }
}
if (Symbol.dispose) WasmFolder.prototype[Symbol.dispose] = WasmFolder.prototype.free;

/**
 * One WinHelp internal file entry.
 */
export class WasmHlpFile {
    static __wrap(ptr) {
        const obj = Object.create(WasmHlpFile.prototype);
        obj.__wbg_ptr = ptr;
        WasmHlpFileFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmHlpFileFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmhlpfile_free(ptr, 0);
    }
    /**
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmhlpfile_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get size() {
        const ret = wasm.__wbg_get_wasmhlpfile_size(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmhlpfile_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set size(arg0) {
        wasm.__wbg_set_wasmhlpfile_size(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) WasmHlpFile.prototype[Symbol.dispose] = WasmHlpFile.prototype.free;

/**
 * One InstallShield file descriptor.
 */
export class WasmInstallShieldFile {
    static __wrap(ptr) {
        const obj = Object.create(WasmInstallShieldFile.prototype);
        obj.__wbg_ptr = ptr;
        WasmInstallShieldFileFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmInstallShieldFileFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasminstallshieldfile_free(ptr, 0);
    }
    /**
     * @returns {number}
     */
    get compressed_size() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_compressed_size(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {string}
     */
    get compression() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasminstallshieldfile_compression(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get data_offset() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_data_offset(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {string}
     */
    get directory() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasminstallshieldfile_directory(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get expanded_size() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_expanded_size(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {string}
     */
    get filename() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasminstallshieldfile_filename(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {string}
     */
    get flags_description() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasminstallshieldfile_flags_description(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get flags() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_flags(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    get index() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_index(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    get link_flags() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_link_flags(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasminstallshieldfile_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get volume() {
        const ret = wasm.__wbg_get_wasminstallshieldfile_volume(this.__wbg_ptr);
        return ret;
    }
    /**
     * @param {number} arg0
     */
    set compressed_size(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_compressed_size(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string} arg0
     */
    set compression(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasminstallshieldfile_compression(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set data_offset(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_data_offset(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string} arg0
     */
    set directory(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasminstallshieldfile_directory(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set expanded_size(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_expanded_size(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string} arg0
     */
    set filename(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasminstallshieldfile_filename(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {string} arg0
     */
    set flags_description(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasminstallshieldfile_flags_description(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set flags(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_flags(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set index(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_index(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set link_flags(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_link_flags(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasminstallshieldfile_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set volume(arg0) {
        wasm.__wbg_set_wasminstallshieldfile_volume(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) WasmInstallShieldFile.prototype[Symbol.dispose] = WasmInstallShieldFile.prototype.free;

/**
 * One InstallShield file group.
 */
export class WasmInstallShieldGroup {
    static __wrap(ptr) {
        const obj = Object.create(WasmInstallShieldGroup.prototype);
        obj.__wbg_ptr = ptr;
        WasmInstallShieldGroupFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmInstallShieldGroupFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasminstallshieldgroup_free(ptr, 0);
    }
    /**
     * @returns {number}
     */
    get first_file() {
        const ret = wasm.__wbg_get_wasminstallshieldgroup_first_file(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    get last_file() {
        const ret = wasm.__wbg_get_wasminstallshieldgroup_last_file(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasminstallshieldgroup_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @param {number} arg0
     */
    set first_file(arg0) {
        wasm.__wbg_set_wasminstallshieldgroup_first_file(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set last_file(arg0) {
        wasm.__wbg_set_wasminstallshieldgroup_last_file(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasminstallshieldgroup_name(this.__wbg_ptr, ptr0, len0);
    }
}
if (Symbol.dispose) WasmInstallShieldGroup.prototype[Symbol.dispose] = WasmInstallShieldGroup.prototype.free;

/**
 * One LIT directory entry.
 */
export class WasmLitFile {
    static __wrap(ptr) {
        const obj = Object.create(WasmLitFile.prototype);
        obj.__wbg_ptr = ptr;
        WasmLitFileFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmLitFileFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmlitfile_free(ptr, 0);
    }
    /**
     * @returns {string | undefined}
     */
    get content_type() {
        const ret = wasm.__wbg_get_wasmlitfile_content_type(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * @returns {string}
     */
    get internal_name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmlitfile_internal_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get offset() {
        const ret = wasm.__wbg_get_wasmlitfile_offset(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {string | undefined}
     */
    get original_name() {
        const ret = wasm.__wbg_get_wasmlitfile_original_name(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * @returns {number}
     */
    get section() {
        const ret = wasm.__wbg_get_wasmlitfile_section(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    get size() {
        const ret = wasm.__wbg_get_wasmlitfile_size(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {string | null} [arg0]
     */
    set content_type(arg0) {
        var ptr0 = isLikeNone(arg0) ? 0 : passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmlitfile_content_type(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {string} arg0
     */
    set internal_name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmlitfile_internal_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set offset(arg0) {
        wasm.__wbg_set_wasmlitfile_offset(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string | null} [arg0]
     */
    set original_name(arg0) {
        var ptr0 = isLikeNone(arg0) ? 0 : passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmlitfile_original_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set section(arg0) {
        wasm.__wbg_set_wasmlitfile_section(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set size(arg0) {
        wasm.__wbg_set_wasmlitfile_size(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) WasmLitFile.prototype[Symbol.dispose] = WasmLitFile.prototype.free;

/**
 * One LIT section.
 */
export class WasmLitSection {
    static __wrap(ptr) {
        const obj = Object.create(WasmLitSection.prototype);
        obj.__wbg_ptr = ptr;
        WasmLitSectionFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmLitSectionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmlitsection_free(ptr, 0);
    }
    /**
     * @returns {number}
     */
    get compressed_length() {
        const ret = wasm.__wbg_get_wasmlitsection_compressed_length(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {boolean}
     */
    get compressed() {
        const ret = wasm.__wbg_get_wasmlitsection_compressed(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * @returns {boolean}
     */
    get encrypted() {
        const ret = wasm.__wbg_get_wasmlitsection_encrypted(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * @returns {number}
     */
    get id() {
        const ret = wasm.__wbg_get_wasmlitsection_id(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmlitsection_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {number}
     */
    get reset_interval() {
        const ret = wasm.__wbg_get_wasmlitsection_reset_interval(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    get uncompressed_length() {
        const ret = wasm.__wbg_get_wasmlitsection_uncompressed_length(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number | undefined}
     */
    get window_size() {
        const ret = wasm.__wbg_get_wasmlitsection_window_size(this.__wbg_ptr);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * @param {number} arg0
     */
    set compressed_length(arg0) {
        wasm.__wbg_set_wasmlitsection_compressed_length(this.__wbg_ptr, arg0);
    }
    /**
     * @param {boolean} arg0
     */
    set compressed(arg0) {
        wasm.__wbg_set_wasmlitsection_compressed(this.__wbg_ptr, arg0);
    }
    /**
     * @param {boolean} arg0
     */
    set encrypted(arg0) {
        wasm.__wbg_set_wasmlitsection_encrypted(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set id(arg0) {
        wasm.__wbg_set_wasmlitsection_id(this.__wbg_ptr, arg0);
    }
    /**
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmlitsection_name(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {number} arg0
     */
    set reset_interval(arg0) {
        wasm.__wbg_set_wasmlitsection_reset_interval(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number} arg0
     */
    set uncompressed_length(arg0) {
        wasm.__wbg_set_wasmlitsection_uncompressed_length(this.__wbg_ptr, arg0);
    }
    /**
     * @param {number | null} [arg0]
     */
    set window_size(arg0) {
        wasm.__wbg_set_wasmlitsection_window_size(this.__wbg_ptr, isLikeNone(arg0) ? Number.MAX_SAFE_INTEGER : (arg0) >>> 0);
    }
}
if (Symbol.dispose) WasmLitSection.prototype[Symbol.dispose] = WasmLitSection.prototype.free;

/**
 * A named byte payload returned by `extract_all`.
 */
export class WasmNamedBytes {
    static __wrap(ptr) {
        const obj = Object.create(WasmNamedBytes.prototype);
        obj.__wbg_ptr = ptr;
        WasmNamedBytesFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmNamedBytesFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmnamedbytes_free(ptr, 0);
    }
    /**
     * @returns {Uint8Array}
     */
    get data() {
        const ret = wasm.__wbg_get_wasmnamedbytes_data(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * @returns {string}
     */
    get name() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.__wbg_get_wasmnamedbytes_name(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @param {Uint8Array | number[]} arg0
     */
    set data(arg0) {
        const ptr0 = passArray8ToWasm0(arg0, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmnamedbytes_data(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @param {string} arg0
     */
    set name(arg0) {
        const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_wasmnamedbytes_name(this.__wbg_ptr, ptr0, len0);
    }
}
if (Symbol.dispose) WasmNamedBytes.prototype[Symbol.dispose] = WasmNamedBytes.prototype.free;

/**
 * Compress `data` with the named codec (default `"zstd"`).
 * @param {Uint8Array | number[]} data
 * @param {string} codec
 * @param {number | null} [level]
 * @returns {Uint8Array}
 */
export function compress(data, codec, level) {
    const val3 = +(isLikeNone(level) ? 0xFFFFFF : level);
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(codec, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.compress(ptr0, len0, ptr1, len1, val3);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v4 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v4;
}

/**
 * Create archive bytes from a JS object mapping entry names to Uint8Array values.
 * @param {any} entries
 * @param {string} format
 * @returns {Uint8Array}
 */
export function create_archive(entries, format) {
    const ptr0 = passStringToWasm0(format, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.create_archive(entries, ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * Decompress `data` with the named codec (default `"zstd"`).
 * @param {Uint8Array | number[]} data
 * @param {string} codec
 * @param {number | null} [expected_size]
 * @returns {Uint8Array}
 */
export function decompress(data, codec, expected_size) {
    const val3 = +(isLikeNone(expected_size) ? Number.MAX_SAFE_INTEGER : (expected_size) >>> 0);
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(codec, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.decompress(ptr0, len0, ptr1, len1, val3);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v4 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v4;
}

/**
 * Detect a codec/archive/format name from magic bytes.
 * @param {Uint8Array | number[]} data
 * @returns {string | undefined}
 */
export function detect_format(data) {
    const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.detect_format(ptr0, len0);
    let v2;
    if (ret[0] !== 0) {
        v2 = getStringFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    }
    return v2;
}

/**
 * The archive format of `data` (e.g. `"zip"`), or `undefined`.
 * @param {Uint8Array | number[]} data
 * @returns {string | undefined}
 */
export function extraction_detect(data) {
    const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.extraction_detect(ptr0, len0);
    return ret[0] === 0 ? undefined : getStringFromWasm0(ret[0], ret[1]);
}

/**
 * Extract `data` (whose file name is `source_name`) once; nested
 * archive entries stay raw leaf files.
 * @param {Uint8Array | number[]} data
 * @param {string} source_name
 * @returns {WasmExtracted[]}
 */
export function extraction_extract(data, source_name) {
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(source_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.extraction_extract(ptr0, len0, ptr1, len1);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * Extract `data` recursively: nested archives are expanded in place,
 * with their contents placed under a path named after the archive.
 * @param {Uint8Array | number[]} data
 * @param {string} source_name
 * @returns {WasmExtracted[]}
 */
export function extraction_extract_recursive(data, source_name) {
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(source_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.extraction_extract_recursive(ptr0, len0, ptr1, len1);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * KWAJ compression name (`None`, `XOR`, `SZDD`, `LZH`, `MSZIP`).
 * @param {Uint8Array | number[]} data
 * @returns {string}
 */
export function kwaj_compression(data) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.kwaj_compression(ptr0, len0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Decompress a KWAJ file.
 * @param {Uint8Array | number[]} data
 * @returns {Uint8Array}
 */
export function kwaj_extract(data) {
    const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.kwaj_extract(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * Names of codecs accepted by `compress` / `decompress`.
 * @returns {string[]}
 */
export function list_codecs() {
    const ret = wasm.list_codecs();
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * Names of archive formats accepted by `createArchive`.
 * @returns {string[]}
 */
export function list_formats() {
    const ret = wasm.list_formats();
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * Decompress a full OAB patch.
 * @param {Uint8Array | number[]} data
 * @returns {Uint8Array}
 */
export function oab_decompress_full(data) {
    const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.oab_decompress_full(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * Apply an incremental OAB patch to a base file.
 * @param {Uint8Array | number[]} patch
 * @param {Uint8Array | number[]} base
 * @returns {Uint8Array}
 */
export function oab_decompress_incremental(patch, base) {
    let ptr0, len0, ptr1, len1;
    try {
        ptr0 = passArray8ToWasm0(patch, wasm.__wbindgen_malloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passArray8ToWasm0(base, wasm.__wbindgen_malloc);
        len1 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.oab_decompress_incremental(ptr0, len0, ptr1, len1);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v3;
}

/**
 * Codecs accepted by [`StreamDecoder`] (incremental engine decoders).
 * @returns {string[]}
 */
export function streaming_decoder_codecs() {
    const ret = wasm.streaming_decoder_codecs();
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * Codecs accepted by [`StreamEncoder`] (incremental engine encoders).
 * @returns {string[]}
 */
export function streaming_encoder_codecs() {
    const ret = wasm.streaming_encoder_codecs();
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * Decompress an SZDD file.
 * @param {Uint8Array | number[]} data
 * @returns {Uint8Array}
 */
export function szdd_extract(data) {
    const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.szdd_extract(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * SZDD format name (`normal` or `qbasic`).
 * @param {Uint8Array | number[]} data
 * @returns {string}
 */
export function szdd_format(data) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.szdd_format(ptr0, len0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_archiveentryinfo_new: function(arg0) {
            const ret = ArchiveEntryInfo.__wrap(arg0);
            return ret;
        },
        __wbg_archivefile_new: function(arg0) {
            const ret = ArchiveFile.__wrap(arg0);
            return ret;
        },
        __wbg_cabinet_new: function(arg0) {
            const ret = Cabinet.__wrap(arg0);
            return ret;
        },
        __wbg_get_2080c49015e35254: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.get(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_get_d7176cfb76d71114: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_instanceof_Uint8Array_d7aeb0dcb3108fea: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Uint8Array;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_length_186163212ffe79c3: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_length_b03a0fabb109b1e9: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_ownKeys_c9890d5405932253: function() { return handleError(function (arg0) {
            const ret = Reflect.ownKeys(arg0);
            return ret;
        }, arguments); },
        __wbg_prototypesetcall_13162965d1fe7aa3: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_wasmchmfile_new: function(arg0) {
            const ret = WasmChmFile.__wrap(arg0);
            return ret;
        },
        __wbg_wasmextracted_new: function(arg0) {
            const ret = WasmExtracted.__wrap(arg0);
            return ret;
        },
        __wbg_wasmfile_new: function(arg0) {
            const ret = WasmFile.__wrap(arg0);
            return ret;
        },
        __wbg_wasmfolder_new: function(arg0) {
            const ret = WasmFolder.__wrap(arg0);
            return ret;
        },
        __wbg_wasmhlpfile_new: function(arg0) {
            const ret = WasmHlpFile.__wrap(arg0);
            return ret;
        },
        __wbg_wasminstallshieldfile_new: function(arg0) {
            const ret = WasmInstallShieldFile.__wrap(arg0);
            return ret;
        },
        __wbg_wasminstallshieldgroup_new: function(arg0) {
            const ret = WasmInstallShieldGroup.__wrap(arg0);
            return ret;
        },
        __wbg_wasmlitfile_new: function(arg0) {
            const ret = WasmLitFile.__wrap(arg0);
            return ret;
        },
        __wbg_wasmlitsection_new: function(arg0) {
            const ret = WasmLitSection.__wrap(arg0);
            return ret;
        },
        __wbg_wasmnamedbytes_new: function(arg0) {
            const ret = WasmNamedBytes.__wrap(arg0);
            return ret;
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./omnizip_wasm_bg.js": import0,
    };
}

const ArchiveFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_archive_free(ptr, 1));
const ArchiveEntryInfoFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_archiveentryinfo_free(ptr, 1));
const ArchiveFileFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_archivefile_free(ptr, 1));
const CabinetFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_cabinet_free(ptr, 1));
const ChmFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_chm_free(ptr, 1));
const HlpFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_hlp_free(ptr, 1));
const InstallShieldHeaderFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_installshieldheader_free(ptr, 1));
const LitFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_lit_free(ptr, 1));
const StreamDecoderFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_streamdecoder_free(ptr, 1));
const StreamEncoderFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_streamencoder_free(ptr, 1));
const WasmChmFileFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmchmfile_free(ptr, 1));
const WasmExtractedFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmextracted_free(ptr, 1));
const WasmFileFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmfile_free(ptr, 1));
const WasmFolderFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmfolder_free(ptr, 1));
const WasmHlpFileFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmhlpfile_free(ptr, 1));
const WasmInstallShieldFileFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasminstallshieldfile_free(ptr, 1));
const WasmInstallShieldGroupFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasminstallshieldgroup_free(ptr, 1));
const WasmLitFileFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmlitfile_free(ptr, 1));
const WasmLitSectionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmlitsection_free(ptr, 1));
const WasmNamedBytesFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmnamedbytes_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function _assertClass(instance, klass) {
    if (!(instance instanceof klass)) {
        throw new Error(`expected instance of ${klass.name}`);
    }
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('omnizip_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
