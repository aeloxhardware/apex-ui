// Boite « Enregistrer sous » native de Windows (Common Item Dialog) avec des options ajoutees DANS la boite
// (IFileDialogCustomize) : Electron ne sait pas le faire (dialog.showSaveDialog n'expose aucun controle).
//
//   saveFile(hwnd: Buffer | null, {
//     title, defaultName, defaultDir?, defaultExt?,
//     filters: [{ name, spec }],              spec : "*.gcode;*.gco" (syntaxe Windows)
//     checkboxes?: [{ id, label, checked }]   cases a cocher ajoutees au bas de la boite
//   }) -> Promise<{ canceled: true } | { canceled: false, path, checks: { [id]: boolean } }>
//
// La boite s'execute sur un thread de travail (STA dedie, comme le fait Chromium) : le processus principal
// d'Electron et le verre du bureau ne sont pas bloques pendant qu'elle est ouverte. `hwnd` (la fenetre
// Electron, win.getNativeWindowHandle()) en fait une boite modale.
#include <node_api.h>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#include <shobjidl.h>
#include <shlobj.h>

#include <cstdio>
#include <cstring>
#include <memory>
#include <string>
#include <vector>

namespace {

struct Filter {
  std::wstring name;
  std::wstring spec;
};

struct Check {
  std::wstring id;
  std::wstring label;
  bool checked = false;
  bool state = false;  // etat a la validation
};

struct Job {
  napi_async_work work = nullptr;
  napi_deferred deferred = nullptr;
  HWND owner = nullptr;
  std::wstring title, name, dir, ext;
  std::vector<Filter> filters;
  std::vector<Check> checks;
  // Resultat.
  HRESULT hr = S_OK;
  bool canceled = false;
  std::wstring path;
};

constexpr DWORD kFirstCheckId = 2000;

template <class T>
struct Release {
  void operator()(T* p) const { if (p) p->Release(); }
};

// Parametrage de la boite : types de fichier, nom, dossier, cases a cocher.
HRESULT configure(IFileSaveDialog* dialog, Job& job) {
  FILEOPENDIALOGOPTIONS options = 0;
  HRESULT hr = dialog->GetOptions(&options);
  if (FAILED(hr)) return hr;
  options |= FOS_OVERWRITEPROMPT | FOS_PATHMUSTEXIST | FOS_FORCEFILESYSTEM | FOS_NOREADONLYRETURN | FOS_STRICTFILETYPES;
  hr = dialog->SetOptions(options);
  if (FAILED(hr)) return hr;
  if (!job.title.empty()) dialog->SetTitle(job.title.c_str());
  if (!job.filters.empty()) {
    std::vector<COMDLG_FILTERSPEC> specs;
    for (const Filter& f : job.filters) specs.push_back({f.name.c_str(), f.spec.c_str()});
    hr = dialog->SetFileTypes(static_cast<UINT>(specs.size()), specs.data());
    if (FAILED(hr)) return hr;
    dialog->SetFileTypeIndex(1);
  }
  if (!job.ext.empty()) dialog->SetDefaultExtension(job.ext.c_str());
  if (!job.name.empty()) dialog->SetFileName(job.name.c_str());
  if (!job.dir.empty()) {
    IShellItem* folder = nullptr;
    if (SUCCEEDED(SHCreateItemFromParsingName(job.dir.c_str(), nullptr, IID_PPV_ARGS(&folder))) && folder) {
      dialog->SetFolder(folder);
      folder->Release();
    }
  }
  if (job.checks.empty()) return S_OK;
  IFileDialogCustomize* custom = nullptr;
  hr = dialog->QueryInterface(IID_PPV_ARGS(&custom));
  if (FAILED(hr)) return hr;
  std::unique_ptr<IFileDialogCustomize, Release<IFileDialogCustomize>> guard(custom);
  for (size_t i = 0; i < job.checks.size(); ++i) {
    hr = custom->AddCheckButton(kFirstCheckId + static_cast<DWORD>(i), job.checks[i].label.c_str(), job.checks[i].checked);
    if (FAILED(hr)) return hr;
  }
  return S_OK;
}

// Lit le chemin choisi et l'etat des cases une fois la boite validee.
HRESULT collect(IFileSaveDialog* dialog, Job& job) {
  IShellItem* item = nullptr;
  HRESULT hr = dialog->GetResult(&item);
  if (FAILED(hr)) return hr;
  PWSTR raw = nullptr;
  hr = item->GetDisplayName(SIGDN_FILESYSPATH, &raw);
  item->Release();
  if (FAILED(hr)) return hr;
  job.path = raw;
  CoTaskMemFree(raw);
  if (job.checks.empty()) return S_OK;
  IFileDialogCustomize* custom = nullptr;
  if (FAILED(dialog->QueryInterface(IID_PPV_ARGS(&custom)))) return S_OK;
  for (size_t i = 0; i < job.checks.size(); ++i) {
    BOOL on = job.checks[i].checked;
    custom->GetCheckButtonState(kFirstCheckId + static_cast<DWORD>(i), &on);
    job.checks[i].state = on != FALSE;
  }
  custom->Release();
  return S_OK;
}

void execute(napi_env, void* data) {
  Job& job = *static_cast<Job*>(data);
  const HRESULT init = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE);
  if (FAILED(init) && init != RPC_E_CHANGED_MODE) {
    job.hr = init;
    return;
  }
  IFileSaveDialog* dialog = nullptr;
  HRESULT hr = CoCreateInstance(CLSID_FileSaveDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dialog));
  if (SUCCEEDED(hr)) {
    hr = configure(dialog, job);
    if (SUCCEEDED(hr)) hr = dialog->Show(IsWindow(job.owner) ? job.owner : nullptr);
    if (hr == HRESULT_FROM_WIN32(ERROR_CANCELLED)) {
      job.canceled = true;
      hr = S_OK;
    } else if (SUCCEEDED(hr)) {
      hr = collect(dialog, job);
    }
    dialog->Release();
  }
  job.hr = hr;
  if (SUCCEEDED(init)) CoUninitialize();
}

std::string to_utf8(const std::wstring& text) {
  if (text.empty()) return {};
  const int size = WideCharToMultiByte(CP_UTF8, 0, text.c_str(), static_cast<int>(text.size()), nullptr, 0, nullptr, nullptr);
  std::string out(static_cast<size_t>(size), '\0');
  WideCharToMultiByte(CP_UTF8, 0, text.c_str(), static_cast<int>(text.size()), out.data(), size, nullptr, nullptr);
  return out;
}

void set_bool(napi_env env, napi_value object, const char* key, bool value) {
  napi_value v;
  napi_get_boolean(env, value, &v);
  napi_set_named_property(env, object, key, v);
}

void set_string(napi_env env, napi_value object, const char* key, const std::string& value) {
  napi_value v;
  napi_create_string_utf8(env, value.c_str(), value.size(), &v);
  napi_set_named_property(env, object, key, v);
}

void complete(napi_env env, napi_status, void* data) {
  Job* job = static_cast<Job*>(data);
  napi_value result;
  if (FAILED(job->hr)) {
    char message[96];
    snprintf(message, sizeof message, "Boite d'enregistrement : echec (HRESULT 0x%08lX).", static_cast<unsigned long>(job->hr));
    napi_value text, error;
    napi_create_string_utf8(env, message, NAPI_AUTO_LENGTH, &text);
    napi_create_error(env, nullptr, text, &error);
    napi_reject_deferred(env, job->deferred, error);
  } else {
    napi_create_object(env, &result);
    set_bool(env, result, "canceled", job->canceled);
    if (!job->canceled) {
      set_string(env, result, "path", to_utf8(job->path));
      napi_value checks;
      napi_create_object(env, &checks);
      for (const Check& c : job->checks) set_bool(env, checks, to_utf8(c.id).c_str(), c.state);
      napi_set_named_property(env, result, "checks", checks);
    }
    napi_resolve_deferred(env, job->deferred, result);
  }
  napi_delete_async_work(env, job->work);
  delete job;
}

bool get_string(napi_env env, napi_value object, const char* key, std::wstring& out) {
  napi_value v;
  napi_valuetype type;
  if (napi_get_named_property(env, object, key, &v) != napi_ok || napi_typeof(env, v, &type) != napi_ok || type != napi_string) return false;
  size_t length = 0;
  napi_get_value_string_utf16(env, v, nullptr, 0, &length);
  std::u16string buffer(length + 1, u'\0');
  napi_get_value_string_utf16(env, v, buffer.data(), buffer.size(), &length);
  out.assign(reinterpret_cast<const wchar_t*>(buffer.data()), length);
  return true;
}

bool get_array(napi_env env, napi_value object, const char* key, napi_value* array, uint32_t* length) {
  napi_value v;
  bool is_array = false;
  if (napi_get_named_property(env, object, key, &v) != napi_ok || napi_is_array(env, v, &is_array) != napi_ok || !is_array) return false;
  *array = v;
  return napi_get_array_length(env, v, length) == napi_ok;
}

void read_filters(napi_env env, napi_value options, Job& job) {
  napi_value array;
  uint32_t length;
  if (!get_array(env, options, "filters", &array, &length)) return;
  for (uint32_t i = 0; i < length; ++i) {
    napi_value item;
    Filter f;
    if (napi_get_element(env, array, i, &item) == napi_ok && get_string(env, item, "name", f.name) && get_string(env, item, "spec", f.spec)) {
      job.filters.push_back(std::move(f));
    }
  }
}

void read_checks(napi_env env, napi_value options, Job& job) {
  napi_value array;
  uint32_t length;
  if (!get_array(env, options, "checkboxes", &array, &length)) return;
  for (uint32_t i = 0; i < length; ++i) {
    napi_value item, flag;
    Check c;
    if (napi_get_element(env, array, i, &item) != napi_ok || !get_string(env, item, "id", c.id) || !get_string(env, item, "label", c.label)) continue;
    if (napi_get_named_property(env, item, "checked", &flag) == napi_ok) napi_get_value_bool(env, flag, &c.checked);
    job.checks.push_back(std::move(c));
  }
}

HWND read_owner(napi_env env, napi_value value) {
  bool is_buffer = false;
  if (napi_is_buffer(env, value, &is_buffer) != napi_ok || !is_buffer) return nullptr;
  void* data = nullptr;
  size_t length = 0;
  if (napi_get_buffer_info(env, value, &data, &length) != napi_ok || length < sizeof(HWND)) return nullptr;
  HWND hwnd = nullptr;
  std::memcpy(&hwnd, data, sizeof(HWND));
  return hwnd;
}

napi_value throw_error(napi_env env, const char* message) {
  napi_throw_error(env, nullptr, message);
  return nullptr;
}

napi_value save_file(napi_env env, napi_callback_info info) {
  size_t argc = 2;
  napi_value argv[2];
  napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
  napi_valuetype type = napi_undefined;
  if (argc < 2 || napi_typeof(env, argv[1], &type) != napi_ok || type != napi_object) return throw_error(env, "saveFile(hwnd, options) : options manquantes.");
  Job* job = new Job();
  job->owner = read_owner(env, argv[0]);
  get_string(env, argv[1], "title", job->title);
  get_string(env, argv[1], "defaultName", job->name);
  get_string(env, argv[1], "defaultDir", job->dir);
  get_string(env, argv[1], "defaultExt", job->ext);
  read_filters(env, argv[1], *job);
  read_checks(env, argv[1], *job);
  napi_value promise, name;
  napi_create_promise(env, &job->deferred, &promise);
  napi_create_string_utf8(env, "apex-save-dialog", NAPI_AUTO_LENGTH, &name);
  napi_create_async_work(env, nullptr, name, execute, complete, job, &job->work);
  napi_queue_async_work(env, job->work);
  return promise;
}

}  // namespace

NAPI_MODULE_INIT() {
  napi_property_descriptor props[] = {
      {"saveFile", nullptr, save_file, nullptr, nullptr, nullptr, napi_default, nullptr},
  };
  napi_define_properties(env, exports, 1, props);
  return exports;
}

#else
NAPI_MODULE_INIT() { return exports; }
#endif
